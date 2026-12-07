'use strict';
window.GlamoraStats=(()=>{
 const el=id=>document.getElementById(id),number=new Intl.NumberFormat('pt-BR');
 const period=el('webStatsPeriod'),btn=el('webStatsRefresh');
 let generation=0,active=false,isDemo=false;
 const cmsg=(text,type='')=>{const e=el('commerceMessage');e.textContent=text;e.className='message '+type;e.hidden=!text};
 function clearCommerce(){el('commerceData').hidden=true;for(const id of ['commerceSources','commerceViewsRank','commerceAddsRank'])el(id).replaceChildren();for(const id of ['commerceOpens','commerceAdds','commerceWhatsApp','commerceCoupons','commerceProductOpens'])el(id).textContent='—';}
 function ranking(id,rows,labels,denominator=null){const container=el(id);if(!rows.length){const p=document.createElement('p');p.className='commerce-stat-note';p.textContent='Nenhum registro no período.';container.append(p);return}const max=denominator===null?Math.max(1,...rows.map(r=>r.total)):Math.max(1,denominator);for(const r of rows){const row=document.createElement('div');row.className='commerce-rank-row';const label=document.createElement('div');label.className='commerce-rank-label';const name=document.createElement('span');name.textContent=labels(r);const value=document.createElement('strong');value.textContent=number.format(r.total)+(denominator===null?'':' ('+(denominator?100*r.total/denominator:0).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%)');label.append(name,value);const track=document.createElement('div');track.className='commerce-track';const bar=document.createElement('div');bar.className='commerce-fill';bar.style.width=(100*r.total/max)+'%';track.append(bar);row.append(label,track);container.append(row)}}
 async function loadCommerce(g,days){clearCommerce();cmsg('Consultando interações…');try{const rows=await GlamoraAPI.commerceStats(days);if(g!==generation||!active)return;if(!Array.isArray(rows)||!rows.every(r=>r&&['page_open','product_impression','product_open','add_to_cart','whatsapp_click','coupon_applied'].includes(r.event)&&typeof r.dimension==='string'&&valid(r.total)))throw Error('Resposta de interações inválida.');const by=k=>rows.filter(r=>r.event===k).sort((a,b)=>b.total-a.total);const sum=k=>by(k).reduce((n,r)=>n+r.total,0);const opens=sum('page_open'),clicks=sum('whatsapp_click');el('commerceOpens').textContent=number.format(opens);el('commerceAdds').textContent=number.format(sum('add_to_cart'));el('commerceWhatsApp').textContent=number.format(clicks);el('commerceCoupons').textContent=number.format(sum('coupon_applied'));el('commerceProductOpens').textContent=number.format(sum('product_open'));const channels=['Instagram','TikTok','WhatsApp','Google','Facebook'];const sources=[...channels,'Outros'].map(dimension=>({dimension,total:by('page_open').filter(r=>dimension==='Outros'?!channels.includes(r.dimension):r.dimension===dimension).reduce((n,r)=>n+r.total,0)}));ranking('commerceSources',sources,r=>r.dimension,opens);ranking('commerceViewsRank',by('product_open').slice(0,10),r=>r.name||'Produto removido ('+r.dimension+')');ranking('commerceAddsRank',by('add_to_cart').slice(0,10),r=>r.name||'Produto removido ('+r.dimension+')');el('commerceData').hidden=false;cmsg(rows.length?'':'Ainda não há interações medidas neste período.');}catch(e){if(g===generation&&active)cmsg(e.message||'Não foi possível consultar interações.','error')}}
 function message(text,type=''){const m=el('webStatsMessage');m.textContent=text;m.className='message '+type;m.hidden=!text}
 function clear(){el('webStatsData').hidden=true;el('webStatsVisits').textContent='—';el('webStatsViews').textContent='—';el('webStatsChart').replaceChildren();el('webStatsRows').replaceChildren();el('webStatsUpdated').textContent=''}
 function valid(n){return Number.isSafeInteger(n)&&n>=0}
 function render(data,days){
  if(!data||data.days!==days||!valid(data.visits)||!valid(data.pageviews)||!Array.isArray(data.daily)||data.daily.length!==days||!data.daily.every(d=>/^\d{4}-\d{2}-\d{2}$/.test(d.date)&&valid(d.visits)&&valid(d.pageviews))||!Number.isFinite(Date.parse(data.updatedAt)))throw Error('A resposta das estatísticas não pôde ser validada.');
  el('webStatsVisits').textContent=number.format(data.visits);el('webStatsViews').textContent=number.format(data.pageviews);
  const chart=el('webStatsChart'),rows=el('webStatsRows'),max=Math.max(1,...data.daily.map(d=>d.visits));
  for(const d of data.daily){
   const date=d.date.split('-').slice(1).reverse().join('/');const day=document.createElement('div');day.className='web-stats-day';
   const col=document.createElement('div');col.className='web-stats-column';const value=document.createElement('span');value.textContent=number.format(d.visits);const bar=document.createElement('div');bar.className='web-stats-bar';bar.style.height=(d.visits?Math.max(3,Math.round(d.visits/max*85)):2)+'px';col.append(value,bar);
   const label=document.createElement('small');label.textContent=date;day.append(col,label);chart.append(day);
   const tr=document.createElement('tr');for(const v of [date,number.format(d.visits),number.format(d.pageviews)]){const td=document.createElement('td');td.textContent=v;tr.append(td)}rows.append(tr);
  }
  el('webStatsUpdated').textContent='Consultado em '+new Date(data.updatedAt).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'})+'. Fonte: Cloudflare Web Analytics.';
  el('webStatsData').hidden=false;
  message(data.visits===0&&data.pageviews===0?'Nenhum acesso registrado no período selecionado. Verifique a coleta no Cloudflare se o site já recebeu visitas.':'');
 }
 async function load(){
  if(!active)return;const g=++generation,days=Number(period.value);clear();clearCommerce();cmsg('');btn.disabled=true;btn.setAttribute('aria-busy','true');
  if(isDemo){message('As estatísticas reais estão disponíveis somente após conectar a conta e entrar no painel.');btn.disabled=false;btn.removeAttribute('aria-busy');return}
  message('Consultando estatísticas do Cloudflare…');
  const commerce=loadCommerce(g,days);
  try{const data=await GlamoraAPI.webStats(days);if(g!==generation||!active)return;render(data,days)}catch(e){if(g===generation&&active)message(e.message||'Não foi possível consultar as estatísticas.','error')}
  finally{await commerce;if(g===generation){btn.disabled=false;btn.removeAttribute('aria-busy')}}
 }
 const share=el('commerceShareLinks');for(const [label,tag] of [['Instagram','instagram'],['TikTok','tiktok'],['WhatsApp','whatsapp']]){const row=document.createElement('div'),l=document.createElement('label'),inp=document.createElement('input'),b=document.createElement('button'),status=document.createElement('p');l.textContent=label;l.htmlFor='share-'+tag;inp.id=l.htmlFor;inp.readOnly=true;inp.value='https://glamoramakes.pages.dev/?utm_source='+tag;b.type='button';b.textContent='Copiar link';status.setAttribute('role','status');b.onclick=async()=>{try{await navigator.clipboard.writeText(inp.value);status.textContent='Link copiado.'}catch{inp.select();status.textContent='Selecione e copie o link.'}};row.append(l,inp,b,status);share.append(row)}
 btn.addEventListener('click',load);period.addEventListener('change',load);
 return {open(demo){active=true;isDemo=demo;period.value='7';load()},close(){active=false;generation++;clear();clearCommerce();cmsg('');message('');btn.disabled=false;btn.removeAttribute('aria-busy')}};
})();
