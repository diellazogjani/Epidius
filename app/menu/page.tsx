'use client';
import {useEffect,useState,useRef} from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
const DeliveryMap=dynamic(()=>import('./DeliveryMap'),{ssr:false});
import {dishes,menuDishes,qebapaOptions,extras,extraPrice,friesPrice,canAddFries,cents,euro,lineTotal,validLine,type Line} from '../../lib/order-menu';
const categories=Array.from(new Set(menuDishes.map(d=>d.cat)));
function photoFor(id:string){
  if(id.startsWith('50-'))return '/images/lacin-'+id.slice(3)+'.webp';
  if(qebapaOptions.some(d=>d.id===id))return '/images/19.webp';
  return '/images/'+id.padStart(2,'0')+'.webp';
}
export default function Menu(){const [cat,setCat]=useState('Të gjitha'),[q,setQ]=useState(''),[cart,setCart]=useState<Line[]>([]),[ready,setReady]=useState(false),[show,setShow]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[mode,setMode]=useState('pickup');
const pending=useRef(false);
const [sessionReady,setSessionReady]=useState(false);
const [profile,setProfile]=useState<{id:string;name:string;phone:string}|null>(null);useEffect(()=>{fetch('/api/account',{cache:'no-store'}).then(r=>r.json()).then(d=>{setProfile(d.customer||null);if(d.customer)setFavorites(d.favorites||[])}).catch(()=>{}).finally(()=>setSessionReady(true));},[]);
const [online,setOnline]=useState(true),[favorites,setFavorites]=useState<string[]>([]),[onlyFavorites,setOnlyFavorites]=useState(false),[sent,setSent]=useState(false);
useEffect(()=>{const sync=()=>setOnline(navigator.onLine);sync();window.addEventListener('online',sync);window.addEventListener('offline',sync);return()=>{window.removeEventListener('online',sync);window.removeEventListener('offline',sync)}},[]);
async function favorite(id:string){if(!profile){window.location.href='/llogaria?next=/menu';return;}const before=favorites;const selected=!before.includes(id);setFavorites(selected?[...before,id]:before.filter(x=>x!==id));try{const r=await fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'favorite',id,selected})});if(!r.ok)throw Error();}catch{setFavorites(before);setNotice('Preferenca nuk u ruajt.');}}
const [unavailable,setUnavailable]=useState<string[]>([]);
useEffect(()=>{let active=true;async function load(){try{const r=await fetch('/api/availability');if(r.ok&&active)setUnavailable(await r.json())}catch{}}load();const t=setInterval(load,5000);return()=>{active=false;clearInterval(t)}},[]);
const [customId,setCustomId]=useState<string|null>(null);
const [location,setLocation]=useState<{lat:number;lng:number}|null>(null);
const owner=profile?.id;
const cartKey=owner?'epidius-cart-v3:'+owner:null;
const pendingKey=owner?'epidius-pending:'+owner:null;
const [loadedKey,setLoadedKey]=useState<string|null>(null);
useEffect(()=>{setReady(false);setCart([]);setLoadedKey(null);if(!cartKey)return;try{const v=JSON.parse(localStorage.getItem(cartKey)||'[]');if(Array.isArray(v))setCart(v.filter(validLine));}catch{}setLoadedKey(cartKey);setReady(true)},[cartKey]);
useEffect(()=>{if(ready&&cartKey&&loadedKey===cartKey)localStorage.setItem(cartKey,JSON.stringify(cart))},[cart,ready,cartKey,loadedKey]);
const total=cart.reduce((s,l)=>s+lineTotal(l),0),count=cart.reduce((s,l)=>s+l.quantity,0);const filtered=menuDishes.filter(d=>(!onlyFavorites||favorites.includes(d.id))&&(cat==='Të gjitha'||d.cat===cat)&&`${d.name} ${d.desc}`.toLowerCase().includes(q.trim().toLowerCase()));
function requireLogin(){if(!sessionReady)return false;if(!profile){window.location.assign('/llogaria?next=/menu');return false;}return ready&&loadedKey===cartKey;}
function add(id:string,fries=false){
  if(!requireLogin())return;
  if(unavailable.includes(id)){setNotice('Produkti nuk është në dispozicion.');return;}
  setSent(false);setNotice('');
  setCart(old=>{const i=old.findIndex(l=>l.id===id&&!!l.fries===fries&&!l.extras.length);
    return i<0?[...old,{id,quantity:1,extras:[],fries}]:old.map((l,j)=>j===i?{...l,quantity:Math.min(99,l.quantity+1)}:l)
  });
  setCustomId(null);
}
function choose(id:string){
  if(!requireLogin())return;
  if(id==='19'){setCustomId(id);return;}
  const d=dishes.find(d=>d.id===id);
  if(d&&canAddFries(d))setCustomId(id);
  else if(d)add(id);
}
const customDish=dishes.find(d=>d.id===customId);
useEffect(()=>{if(!customId)return;const close=(e:KeyboardEvent)=>{if(e.key==='Escape')setCustomId(null)};document.addEventListener('keydown',close);return ()=>document.removeEventListener('keydown',close)},[customId]);
function change(i:number,delta:number){setCart(old=>old.map((l,j)=>j===i?{...l,quantity:Math.min(99,l.quantity+delta)}:l).filter(l=>l.quantity>0))}
return <><header><a className="brand" href="/">EPIDIUS<span>FOOD & DINING</span></a><a href="/" className="home-link">Ballina</a><a href="/llogaria">Llogaria ime</a><button className="order-button" onClick={()=>{if(requireLogin())setShow(true)}}>Porosia ({count}) · {euro(total)}</button></header><main className="order-menu">{!online&&<p role="status" className="ep-offline">Pa internet — mund të shikosh menunë e ruajtur, por jo të dërgosh porosi.</p>}<div className="order-intro"><p className="eyebrow">NGA KUZHINA JONË</p><h1>Zgjidh shijen tënde.</h1><p>Menuja e Epidius · Porosit direkt</p><input aria-label="Kërko" placeholder="Kërko ushqim ose pije..." value={q} onChange={e=>setQ(e.target.value)}/></div><div className="order-filters"><button aria-pressed={onlyFavorites} onClick={()=>setOnlyFavorites(!onlyFavorites)}>♡ Të preferuarat ({favorites.length})</button>{['Të gjitha',...categories].map(c=><button key={c} aria-pressed={cat===c} onClick={()=>setCat(c)}>{c}</button>)}</div>{categories.filter(c=>filtered.some(d=>d.cat===c)).map(c=><section key={c} className="food-section"><h2>{c}</h2><div className="food-grid">{filtered.filter(d=>d.cat===c).map(d=><article className="food-card" key={d.id}>{photoFor(d.id)&&<div className="food-photo"><Image src={photoFor(d.id)} alt={d.name+' – foto ilustruese'} fill sizes="(max-width: 560px) 50vw, (max-width: 900px) 33vw, 250px" style={{objectFit:"cover"}} /></div>}<div className="food-body"><div className="ep-food-title"><h3>{d.name}</h3><button type="button" aria-label={favorites.includes(d.id)?"Hiq nga të preferuarat":"Shto te të preferuarat"} aria-pressed={favorites.includes(d.id)} onClick={()=>favorite(d.id)}>{favorites.includes(d.id)?"♥":"♡"}</button></div><p>{d.desc}</p><div className="food-bottom"><strong>{d.price}</strong><button aria-label={'Shto '+d.name} disabled={!sessionReady||unavailable.includes(d.id)} onClick={()=>choose(d.id)}>{unavailable.includes(d.id)?'Nuk ka':'+ Shto'}</button></div></div></article>)}</div></section>)}{!filtered.length&&<p>Nuk u gjet asnjë artikull.</p>}</main>{count>0&&<button className="floating-cart" onClick={()=>{if(requireLogin())setShow(true)}}>Shiko porosinë ({count}) · {euro(total)}</button>}{customId&&<div className="cart-overlay" onClick={()=>setCustomId(null)}>
  <aside className="cart-panel" role="dialog" aria-modal="true" aria-label="Përshtat porosinë" onClick={e=>e.stopPropagation()}>
    <div className="cart-head"><h2>{customId==='19'?'Qebapa':customDish?.name}</h2><button autoFocus onClick={()=>setCustomId(null)} aria-label="Mbyll">×</button></div>
    {customId==='19'?<>
      <p>Zgjidh sasinë · 0.60 € / copë</p>
      <div className="food-bottom" style={{display:'grid',gap:10}}>{qebapaOptions.map(d=><button key={d.id} disabled={!sessionReady||unavailable.includes(d.id)} onClick={()=>choose(d.id)}>{d.name} · {d.price}</button>)}</div>
    </>:customDish&&<>
      <img src={photoFor(customDish.id)} alt={customDish.name} style={{display:'block',width:'100%',maxHeight:230,objectFit:'cover',borderRadius:8,marginBottom:16}}/>
      {qebapaOptions.some(d=>d.id===customId)&&<button onClick={()=>setCustomId('19')} style={{marginBottom:12}}>← Ndrysho sasinë</button>}
      <h3>Dëshiron edhe pomfrit?</h3>
      <div className="food-bottom" style={{display:'grid',gap:12,marginTop:10}}>
        <button onClick={()=>add(customDish.id,false)}>Pa pomfrit · {customDish.price}</button>
        <button onClick={()=>add(customDish.id,true)}>Me pomfrit (+{euro(friesPrice)}) · {euro(cents(customDish.price)+friesPrice)}</button>
      </div>
    </>}
  </aside>
</div>}{show&&<div className="cart-overlay" onClick={()=>{if(!busy)setShow(false)}}><aside className="cart-panel" role="dialog" aria-label="Porosia" onClick={e=>e.stopPropagation()}><div className="cart-head"><h2>Porosia jote</h2><button onClick={()=>{if(!busy)setShow(false)}} aria-label="Mbyll">×</button></div>{cart.map((l,i)=><article key={i} className="cart-line"><div className="food-bottom"><strong>{dishes.find(d=>d.id===l.id)?.name}{l.fries?' + Pomfrit':''}</strong><button disabled={busy} onClick={()=>setCart(old=>old.filter((_,j)=>j!==i))}>Fshi</button></div><div className="food-bottom"><div><button disabled={busy} onClick={()=>change(i,-1)}>−</button> {l.quantity} <button disabled={busy} onClick={()=>change(i,1)}>+</button></div><b>{euro(lineTotal(l))}</b></div>{dishes.some(d=>d.id===l.id&&canAddFries(d))&&<label style={{display:'flex',alignItems:'center',gap:8,margin:'8px 0'}}><input disabled={busy} type="checkbox" style={{width:"auto"}} checked={!!l.fries} onChange={e=>setCart(old=>old.map((v,j)=>j===i?{...v,fries:e.target.checked}:v))}/> Pomfrit +{euro(friesPrice)} / porcion</label>}{!dishes.find(d=>d.id===l.id)?.cat.startsWith('Pije')&&<details><summary>Extra {l.extras.length?`(${l.extras.length})`:''}</summary>{extras.map(x=><label key={x}><input disabled={busy} type="checkbox" checked={l.extras.includes(x)} onChange={e=>setCart(old=>old.map((v,j)=>j===i?{...v,extras:e.target.checked?[...v.extras,x]:v.extras.filter(a=>a!==x)}:v))}/>{x} +{euro(extraPrice)}</label>)}</details>}</article>)}<h3>Nëntotali: {euro(total)}</h3>{cart.length>0&&<form onSubmit={async e=>{e.preventDefault();if(!requireLogin()||!pendingKey||pending.current||!online||!navigator.onLine)return;pending.current=true;const f=new FormData(e.currentTarget);setBusy(true);setNotice('');try{const requestKey=localStorage.getItem(pendingKey)||crypto.randomUUID();localStorage.setItem(pendingKey,requestKey);const r=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({requestKey,name:f.get('name'),phone:f.get('phone'),mode,address:mode==='pickup'?'Merre vetë në lokal':String(f.get('city'))+', '+String(f.get('address')),location:mode==='delivery'?location:null,deliveryDetails:mode==='delivery'?f.get('deliveryDetails'):'',notes:f.get('notes'),items:cart})});const data=await r.json();setNotice(data.message);if(r.status===401){window.location.href="/llogaria?next=/menu";return;}if(r.ok){localStorage.removeItem(pendingKey);setCart([]);setSent(true)}else if(r.status<500)localStorage.removeItem(pendingKey)}catch{setNotice('Lidhja dështoi. Provo përsëri.')}finally{pending.current=false;setBusy(false)}}}><fieldset disabled={busy} className="checkout-fields"><label>Emri<input name="name" defaultValue={profile?.name} required maxLength={120} autoComplete="name"/></label><label>Telefoni<input name="phone" defaultValue={profile?.phone} type="tel" pattern="[+0-9 ()-]{7,25}" required maxLength={40} autoComplete="tel"/></label><fieldset className="delivery-method"><legend>Si dëshiron ta pranosh porosinë?</legend>{[{id:'pickup',name:'Merre vetë në lokal',desc:'E merr porosinë në Epidius.'},{id:'delivery',name:'Delivery – Dërgesë në adresë',desc:'Ta dërgojmë në adresën tënde.'}].map(m=><label key={m.id} className={mode===m.id?'chosen':''}><input type="radio" name="mode" checked={mode===m.id} onChange={()=>setMode(m.id)}/><span><b>{m.name}</b><small>{m.desc}</small></span></label>)}</fieldset>{mode==='delivery'&&<><label>Qyteti / Lagjja<input name="city" required maxLength={80} autoComplete="address-level2"/></label><label>Rruga dhe numri<input name="address" required maxLength={150} autoComplete="street-address"/></label><DeliveryMap onChange={setLocation}/><label className="wide-field">Kati, hyrja, banesa ose udhëzime<textarea name="deliveryDetails" maxLength={200}/></label><p>Tarifa dhe mundësia e dërgesës konfirmohen nga stafi.</p></>}<label className="wide-field">Shënime për porosinë<textarea name="notes" maxLength={250} placeholder="Pa qepë, hyrja, kati..."/></label><button className="order-button" disabled={busy||!online}>{busy?'Duke dërguar...':'Dërgo porosinë'}</button></fieldset></form>}{!cart.length&&<p>Shporta është e zbrazët.</p>}<p role="status">{notice}</p>{sent&&<a className="order-button" href="/llogaria">Përcill porosinë →</a>}</aside></div>}</>}
