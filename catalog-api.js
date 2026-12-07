'use strict';
window.GlamoraAPI=(()=>{
 const cfg=window.GLAMORA_CONFIG||{};
 const base=String(cfg.supabaseUrl||'').trim().replace(/\/+$/,'');
 const key=String(cfg.supabasePublishableKey||'').trim();
 function publicKey(k){if(k.startsWith('sb_publishable_'))return true;try{const v=k.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');return JSON.parse(atob(v)).role==='anon'}catch{return false}}
 const ready=/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(base)&&publicKey(key);
 let session=null;
 async function request(path,opts={},authenticated=false){
  if(!ready)throw Error('Banco de dados ainda não configurado.');
  if(authenticated&&!session)throw Error('Entre novamente para continuar.');
  if(authenticated&&session.expires_at*1000<Date.now()+45000){
   try{session=await request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:session.refresh_token})});}catch(e){session=null;throw Error('Sessão expirada. Entre novamente.');}
  }
  const headers={'apikey':key,...(key.startsWith('eyJ')?{'Authorization':'Bearer '+key}:{}),...(authenticated?{'Authorization':'Bearer '+session.access_token}:{}),...(opts.body?{'Content-Type':'application/json'}:{}),...opts.headers};
  const res=await fetch(base+path,{...opts,headers,cache:'no-store'});
  const raw=await res.text();let body;try{body=raw?JSON.parse(raw):null}catch{body=null}
  if(!res.ok)throw Error(body?.message||body?.msg||body?.error_description||'Não foi possível concluir. Código '+res.status);
  return body;
 }
 function safeImage(value){const v=String(value||'');if(/^\/assets\/[a-zA-Z0-9_.-]+$/.test(v))return v;if(ready&&v.startsWith(base+'/storage/v1/object/public/product-photos/')&&/^[-a-zA-Z0-9_.]+$/.test(v.split('/').pop()))return v;return '/assets/sem-foto.svg';}
 async function login(email,password){session=await request('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email,password})});try{if(await request('/rest/v1/rpc/is_glamora_admin',{method:'POST',body:'{}'},true)!==true)throw Error('Esta conta não possui acesso administrativo.');return session.user.email;}catch(e){session=null;throw e}}
 async function logout(){try{if(session)await request('/auth/v1/logout',{method:'POST'},true)}finally{session=null}}
 async function list(admin=false){const results=[];for(let start=0;start<10000;start+=200){const rows=await request('/rest/v1/products?select=*&order=position.asc,id.asc&limit=200&offset='+start+(admin?'':'&active=eq.true'),{},admin);results.push(...rows);if(rows.length<200)return results;}throw Error('Limite de leitura do catálogo alcançado.');}
 async function insert(rows){return request('/rest/v1/products',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify(rows)},true)}
 async function update(id,changes){return request('/rest/v1/products?id=eq.'+encodeURIComponent(id),{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify(changes)},true).then(rows=>{if(rows.length!==1)throw Error('Produto não encontrado ou sem acesso.');return rows[0]})}
 async function removeProduct(id){if(!id||!/^[-a-zA-Z0-9_]{1,80}$/.test(id))throw Error('Produto inválido.');const rows=await request('/rest/v1/products?id=eq.'+encodeURIComponent(id),{method:'DELETE',headers:{Prefer:'return=representation'}},true);if(!Array.isArray(rows)||rows.length!==1||rows[0].id!==id)throw Error('Produto não encontrado ou sem permissão para excluir.');return rows[0];}
 async function upload(blob){const path=crypto.randomUUID()+'.jpg';await request('/storage/v1/object/product-photos/'+path,{method:'POST',headers:{'Content-Type':'image/jpeg','x-upsert':'false'},body:blob},true);return base+'/storage/v1/object/public/product-photos/'+path}
 async function coupons(){return request('/rest/v1/coupons?select=*&order=code.asc',{},true)}
 async function createCoupon(row){return request('/rest/v1/coupons',{method:'POST',headers:{Prefer:'return=representation'},body:JSON.stringify(row)},true)}
 async function updateCoupon(code,row){return request('/rest/v1/coupons?code=eq.'+encodeURIComponent(code),{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify(row)},true).then(rows=>{if(rows.length!==1)throw Error('Cupom não encontrado ou sem acesso.');return rows[0]})}
 async function lookupCoupon(code){return request('/rest/v1/rpc/lookup_glamora_coupon',{method:'POST',body:JSON.stringify({p_code:code})}).then(rows=>rows[0]||null)}
 async function categories(){const results=[];for(let offset=0;offset<10000;offset+=200){const rows=await request('/rest/v1/categories?select=name&order=name.asc&limit=200&offset='+offset,{},true);results.push(...rows);if(rows.length<200)return results;}throw Error('Limite de leitura das categorias alcançado.');}
 async function createCategory(name){const rows=await request('/rest/v1/categories',{method:'POST',headers:{Prefer:'return=representation'},body:JSON.stringify({name})},true);if(!Array.isArray(rows)||rows.length!==1)throw Error('Não foi possível salvar a categoria.');return rows[0];}
 async function removeCategory(name){if(typeof name!=='string'||!name.trim()||name.length>80)throw Error('Categoria inválida.');const removed=await request('/rest/v1/rpc/delete_glamora_category',{method:'POST',body:JSON.stringify({p_name:name})},true);if(removed!==name)throw Error('Não foi possível confirmar a exclusão. Atualize o painel.');return {name:removed};}
 async function editCategoryProducts(category,changes){const count=await request('/rest/v1/rpc/edit_glamora_category_products',{method:'POST',body:JSON.stringify({p_category:category,p_changes:changes})},true);if(count!==changes.length)throw Error('Não foi possível confirmar todas as alterações. Atualize o painel.');return count;}
 async function webStats(days){return request('/functions/v1/glamora-web-stats',{method:'POST',body:JSON.stringify({days})},true);}
 async function recordCommerce(events){return request('/rest/v1/rpc/record_glamora_commerce_events',{method:'POST',body:JSON.stringify({p_events:events}),keepalive:true});}
 async function commerceStats(days){return request('/rest/v1/rpc/glamora_commerce_stats',{method:'POST',body:JSON.stringify({p_days:days})},true);}
 return {recordCommerce,commerceStats,webStats,editCategoryProducts,categories,createCategory,removeCategory,ready,safeImage,login,logout,list,insert,update,removeProduct,upload,coupons,createCoupon,updateCoupon,lookupCoupon};
})();
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
