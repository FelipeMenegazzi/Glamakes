'use strict';
(()=>{
 const id=String(window.GLAMORA_CONFIG?.googleMeasurementId||'');
 const enabled=/^G-[A-Z0-9]+$/.test(id);let allowed=false,loaded=false;
 function choice(){try{return localStorage.getItem('glamora-analytics-choice')}catch{return null}}
 function save(value){try{localStorage.setItem('glamora-analytics-choice',value)}catch{}}
 function start(){if(!enabled||loaded)return;loaded=true;window['ga-disable-'+id]=false;window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};gtag('js',new Date());gtag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false});const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);document.head.append(script)}
 function select(yes){allowed=yes;save(yes?'yes':'no');window['ga-disable-'+id]=!yes;if(yes){start();window['ga-disable-'+id]=false}document.querySelector('.privacy-banner')?.remove()}
 window.track=(name,params={})=>{if(enabled&&allowed&&loaded&&typeof window.gtag==='function')gtag('event',name,params)};
 window.analyticsPreference=()=>{if(!enabled){alert('A coleta de estatísticas ainda não foi ativada nesta loja.');return}if(document.querySelector('.privacy-banner'))return;const b=document.createElement('aside');b.className='privacy-banner';b.setAttribute('role','region');b.setAttribute('aria-label','Preferências de privacidade');b.innerHTML='<strong>Preferências de privacidade</strong><p>Usamos estatísticas opcionais do Google Analytics para entender visitas e interações. Você pode recusar e continuar comprando normalmente.</p><button type="button">Aceitar estatísticas</button><button type="button">Recusar</button>';b.querySelectorAll('button')[0].onclick=()=>select(true);b.querySelectorAll('button')[1].onclick=()=>select(false);document.body.append(b)};
 if(enabled){const c=choice();if(c==='yes'){allowed=true;start()}else if(c!=='no'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',analyticsPreference);else analyticsPreference()}}
})();
