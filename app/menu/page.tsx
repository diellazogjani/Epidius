'use client';
import {useEffect,useState,useRef} from 'react';
import dynamic from 'next/dynamic';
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
const [unavailable,setUnavailable]=useState<string[]>([]);
useEffect(()=>{let active=true;async function load(){try{const r=await fetch('/api/availability');if(r.ok&&active)setUnavailable(await r.json())}catch{}}load();const t=setInterval(load,5000);return()=>{active=false;clearInterval(t)}},[]);
const [customId,setCustomId]=useState<string|null>(null);
const [location,setLocation]=useState<{lat:number;lng:number}|null>(null);
useEffect(()=>{try{const v=JSON.parse(localStorage.getItem('epidius-cart-v2')||'[]');if(Array.isArray(v)){const migrated=v.map(l=>l&&l.id==='9'?{...l,id:'5',fries:true}:l);setCart(migrated.filter(validLine));if(v.some(l=>l?.id==='50'))setNotice('Për Laçin zgjidh shijen në meny.');}}catch{}setReady(true)},[]);useEffect(()=>{if(ready)localStorage.setItem('epidius-cart-v2',JSON.stringify(cart))},[cart,ready]);
const total=cart.reduce((s,l)=>s+lineTotal(l),0),count=cart.reduce((s,l)=>s+l.quantity,0);const filtered=menuDishes.filter(d=>(cat==='Të gjitha'||d.cat===cat)&&`${d.name} ${d.desc}`.toLowerCase().includes(q.trim().toLowerCase()));
function add(id:string,fries=false){
  setNotice('');
  setCart(old=>{const i=old.findIndex(l=>l.id===id&&!!l.fries===fries&&!l.extras.length);
    return i<0?[...old,{id,quantity:1,extras:[],fries}]:old.map((l,j)=>j===i?{...l,quantity:Math.min(99,l.quantity+1)}:l)
  });
  setCustomId(null);
}
function choose(id:string){
  if(id==='19'){setCustomId(id);return;}
  const d=dishes.find(d=>d.id===id);
  if(d&&canAddFries(d))setCustomId(id);
  else if(d)add(id);
}
const customDish=dishes.find(d=>d.id===customId);
useEffect(()=>{if(!customId)return;const close=(e:KeyboardEvent)=>{if(e.key==='Escape')setCustomId(null)};document.addEventListener('keydown',close);return ()=>document.removeEventListener('keydown',close)},[customId]);
function change(i:number,delta:number){setCart(old=>old.map((l,j)=>j===i?{...l,quantity:Math.min(99,l.quantity+delta)}:l).filter(l=>l.quantity>0))}
return <><header><a className="brand" href="/">EPIDIUS<span>FOOD & DINING</span></a><a href="/" className="home-link">Ballina</a><a href="/porosia">Porosia ime</a><button className="order-button" onClick={()=>setShow(true)}>Porosia ({count}) · {euro(total)}</button></header><main className="order-menu"><div className="order-intro"><p className="eyebrow">NGA KUZHINA JONË</p><h1>Zgjidh shijen tënde.</h1><p>Menuja e Epidius · Porosit direkt</p><input aria-label="Kërko" placeholder="Kërko ushqim ose pije..." value={q} onChange={e=>setQ(e.target.value)}/></div><div className="order-filters">{['Të gjitha',...categories].map(c=><button key={c} aria-pressed={cat===c} onClick={()=>setCat(c)}>{c}</button>)}</div>{categories.filter(c=>filtered.some(d=>d.cat===c)).map(c=><section key={c} className="food-section"><h2>{c}</h2><div className="food-grid">{filtered.filter(d=>d.cat===c).map(d=><article className="food-card" key={d.id}>{photoFor(d.id)&&<div className="food-photo"><img src={photoFor(d.id)} alt={d.name+' – foto ilustruese'} loading="lazy" onError={e=>{e.currentTarget.parentElement!.hidden=true}}/></div>}<div className="food-body"><h3>{d.name}</h3><p>{d.desc}</p><div className="food-bottom"><strong>{d.price}</strong><button aria-label={'Shto '+d.name} disabled={unavailable.includes(d.id)} onClick={()=>choose(d.id)}>{unavailable.includes(d.id)?'Nuk ka':'+ Shto'}</button></div></div></article>)}</div></section>)}{!filtered.length&&<p>Nuk u gjet asnjë artikull.</p>}</main>{count>0&&<button className="floating-cart" onClick={()=>setShow(true)}>Shiko porosinë ({count}) · {euro(total)}</button>}{customId&&<div className="cart-overlay" onClick={()=>setCustomId(null)}>
  <aside className="cart-panel" role="dialog" aria-modal="true" aria-label="Përshtat porosinë" onClick={e=>e.stopPropagation()}>
    <div className="cart-head"><h2>{customId==='19'?'Qebapa':customDish?.name}</h2><button autoFocus onClick={()=>setCustomId(null)} aria-label="Mbyll">×</button></div>
    {customId==='19'?<>
      <p>Zgjidh sasinë · 0.60 € / copë</p>
      <div className="food-bottom" style={{display:'grid',gap:10}}>{qebapaOptions.map(d=><button key={d.id} onClick={()=>choose(d.id)}>{d.name} · {d.price}</button>)}</div>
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
</div>}{show&&<div className="cart-overlay" onClick={()=>{if(!busy)setShow(false)}}><aside className="cart-panel" role="dialog" aria-label="Porosia" onClick={e=>e.stopPropagation()}><div className="cart-head"><h2>Porosia jote</h2><button onClick={()=>{if(!busy)setShow(false)}} aria-label="Mbyll">×</button></div>{cart.map((l,i)=><article key={i} className="cart-line"><div className="food-bottom"><strong>{dishes.find(d=>d.id===l.id)?.name}{l.fries?' + Pomfrit':''}</strong><button disabled={busy} onClick={()=>setCart(old=>old.filter((_,j)=>j!==i))}>Fshi</button></div><div className="food-bottom"><div><button disabled={busy} onClick={()=>change(i,-1)}>−</button> {l.quantity} <button disabled={busy} onClick={()=>change(i,1)}>+</button></div><b>{euro(lineTotal(l))}</b></div>{dishes.some(d=>d.id===l.id&&canAddFries(d))&&<label style={{display:'flex',alignItems:'center',gap:8,margin:'8px 0'}}><input disabled={busy} type="checkbox" style={{width:"auto"}} checked={!!l.fries} onChange={e=>setCart(old=>old.map((v,j)=>j===i?{...v,fries:e.target.checked}:v))}/> Pomfrit +{euro(friesPrice)} / porcion</label>}{!dishes.find(d=>d.id===l.id)?.cat.startsWith('Pije')&&<details><summary>Extra {l.extras.length?`(${l.extras.length})`:''}</summary>{extras.map(x=><label key={x}><input disabled={busy} type="checkbox" checked={l.extras.includes(x)} onChange={e=>setCart(old=>old.map((v,j)=>j===i?{...v,extras:e.target.checked?[...v.extras,x]:v.extras.filter(a=>a!==x)}:v))}/>{x} +{euro(extraPrice)}</label>)}</details>}</article>)}<h3>Nëntotali: {euro(total)}</h3>{cart.length>0&&<form onSubmit={async e=>{e.preventDefault();if(pending.current)return;pending.current=true;const f=new FormData(e.currentTarget);setBusy(true);setNotice('');try{const requestKey=localStorage.getItem('epidius-pending')||crypto.randomUUID();localStorage.setItem('epidius-pending',requestKey);const r=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({requestKey,name:f.get('name'),phone:f.get('phone'),mode,address:mode==='pickup'?'Merre vetë në lokal':mode==='table'?'Tavolina '+f.get('table'):String(f.get('city'))+', '+String(f.get('address')),location:mode==='delivery'?location:null,deliveryDetails:mode==='delivery'?f.get('deliveryDetails'):'',notes:f.get('notes'),items:cart})});const data=await r.json();setNotice(data.message);if(r.ok){localStorage.setItem('epidius-tracking',data.token);localStorage.removeItem('epidius-pending');setCart([])}else if(r.status<500)localStorage.removeItem('epidius-pending')}catch{setNotice('Lidhja dështoi. Provo përsëri.')}finally{pending.current=false;setBusy(false)}}}><fieldset disabled={busy} className="checkout-fields"><label>Emri<input name="name" required maxLength={120} autoComplete="name"/></label><label>Telefoni<input name="phone" type="tel" pattern="[+0-9 ()-]{7,25}" required maxLength={40} autoComplete="tel"/></label><fieldset className="delivery-method"><legend>Si dëshiron ta pranosh porosinë?</legend>{[{id:'pickup',name:'Merre vetë në lokal',desc:'E merr porosinë në Epidius.'},{id:'table',name:'Shërbim në tavolinë',desc:'Ta sjellim në tavolinën tënde.'},{id:'delivery',name:'Delivery – Dërgesë në adresë',desc:'Ta dërgojmë në adresën tënde.'}].map(m=><label key={m.id} className={mode===m.id?'chosen':''}><input type="radio" name="mode" checked={mode===m.id} onChange={()=>setMode(m.id)}/><span><b>{m.name}</b><small>{m.desc}</small></span></label>)}</fieldset>{mode==='table'&&<label>Numri i tavolinës<input name="table" type="number" min="1" max="999" required placeholder="P.sh. 4"/></label>}{mode==='delivery'&&<><label>Qyteti / Lagjja<input name="city" required maxLength={80} autoComplete="address-level2"/></label><label>Rruga dhe numri<input name="address" required maxLength={150} autoComplete="street-address"/></label><DeliveryMap onChange={setLocation}/><label className="wide-field">Kati, hyrja, banesa ose udhëzime<textarea name="deliveryDetails" maxLength={200}/></label><p>Tarifa dhe mundësia e dërgesës konfirmohen nga stafi.</p></>}<label className="wide-field">Shënime për porosinë<textarea name="notes" maxLength={250} placeholder="Pa qepë, hyrja, kati..."/></label><button className="order-button" disabled={busy}>{busy?'Duke dërguar...':'Dërgo porosinë'}</button></fieldset></form>}{!cart.length&&<p>Shporta është e zbrazët.</p>}<p role="status">{notice}</p></aside></div>}</>}
