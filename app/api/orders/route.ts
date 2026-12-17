import {allowedOrigin} from '../../../lib/security.mjs';
import {customer} from '../../../lib/customer-session';
import {canTransition, adminAllowed} from '../../../lib/order-policy.mjs';
import {randomUUID,timingSafeEqual} from 'node:crypto';
import {neon} from '@neondatabase/serverless';
import {dishes,validLine,unitPrice,type Line} from '../../../lib/order-menu';

const reply=(message:string,status=200)=>Response.json({message},{status});
function authorized(r:Request){const a=Buffer.from(process.env.ADMIN_KEY||''),b=Buffer.from(r.headers.get('x-admin-key')||'');return a.length>0&&a.length===b.length&&timingSafeEqual(a,b)}

export async function POST(r:Request){
  try{
    if(!allowedOrigin(r.headers.get('origin'),r.url,process.env.APP_URL))return reply('Pa leje.',403);
    const b=await r.json();
    const c=await customer(); if(!c)return reply("Kyçu për të dërguar porosinë.",401);
    if(typeof b.requestKey!=='string'||!/^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i.test(b.requestKey))return reply('Identifikues i pavlefshëm.',400);
    if(![b.name,b.phone,b.address].every(v=>typeof v==='string'&&v.trim()&&v.length<=250)||!Array.isArray(b.items)||!b.items.length||b.items.length>50)return reply('Plotëso të dhënat.',400);
    if(!["pickup","delivery"].includes(b.mode)||typeof b.notes!=="string"||b.notes.length>250||!/^\+?[0-9 ()-]{7,25}$/.test(b.phone))return reply("Kontrollo të dhënat e porosisë.",400);
    if(b.mode==='delivery'&&((b.location!=null&&(!Number.isFinite(b.location.lat)||!Number.isFinite(b.location.lng)||Math.abs(b.location.lat)>90||Math.abs(b.location.lng)>180))||typeof b.deliveryDetails!=='string'||b.deliveryDetails.length>200))return reply('Kontrollo adresën.',400);
    if(!b.items.every(validLine))return reply('Produkte të pavlefshme.',400);
    const items=b.items.map((i:Line)=>{
      const p=dishes.find(p=>p.id===i.id)!;
      return {id:p.id,name:p.name+(i.fries?' + Pomfrit':''),extras:i.extras,fries:!!i.fries,price:unitPrice(i)/100,quantity:i.quantity};
    });
    const total=items.reduce((s:number,i:{price:number;quantity:number})=>s+Math.round(i.price*100)*i.quantity,0)/100;
    if(!process.env.DATABASE_URL)return reply('Databaza nuk është konfiguruar. Porosia nuk u ruajt.',503);
    const sql=neon(process.env.DATABASE_URL);
    const previous=await sql`SELECT id,tracking_token FROM orders WHERE request_key=${b.requestKey}::uuid AND customer_id=${c.id}`;
    if(previous.length)return Response.json({message:'Porosia është regjistruar.',id:previous[0].id,token:previous[0].tracking_token});
    const token=randomUUID();
    const rows=await sql`INSERT INTO orders(customer_name,phone,address,items,total,request_key,tracking_token,customer_id) SELECT ${b.name},${b.phone},${b.mode+": "+b.address+(b.mode==='delivery'&&b.deliveryDetails?" | Detaje: "+b.deliveryDetails:"")+(b.mode==='delivery'&&b.location?" | Harta: https://www.openstreetmap.org/?mlat="+b.location.lat+"&mlon="+b.location.lng:"")+(b.notes?" | Shënime: "+b.notes:"")},${JSON.stringify(items)}::jsonb,${total},${b.requestKey}::uuid,${token}::uuid,${c.id}::uuid WHERE NOT EXISTS (SELECT 1 FROM unavailable_products WHERE id IN (SELECT value->>'id' FROM jsonb_array_elements(${JSON.stringify(items)}::jsonb))) ON CONFLICT(request_key) DO NOTHING RETURNING id,tracking_token`;
    if(!rows.length){const existing=await sql`SELECT id,tracking_token FROM orders WHERE request_key=${b.requestKey}::uuid AND customer_id=${c.id}`;if(existing.length)return Response.json({message:'Porosia është regjistruar.',id:existing[0].id,token:existing[0].tracking_token});return reply('Një produkt nuk është në dispozicion. Kontrollo shportën.',409);}
    return Response.json({message:`Porosia #${rows[0].id} u regjistrua. Në pritje të konfirmimit.`,id:rows[0].id,token:rows[0].tracking_token},{status:201});
  }catch{return reply('Porosia nuk u konfirmua. Provo përsëri.',503)}
}
export async function GET(r:Request){if(!authorized(r))return reply('Qasje e ndaluar.',401);if(!process.env.DATABASE_URL)return reply('Databaza nuk është konfiguruar.',503);try{const sql=neon(process.env.DATABASE_URL);return Response.json(await sql`SELECT * FROM orders ORDER BY created_at DESC LIMIT 100`)}catch{return reply('Gabim në databazë.',500)}}
export async function PATCH(r:Request){if(!adminAllowed(authorized(r)))return reply('Qasje e ndaluar.',403);try{const {id,status,reason}=await r.json();const rejectionReason=typeof reason==='string'?reason.trim():'';if(status==='refuzuar'&&(rejectionReason.length<3||rejectionReason.length>500))return reply('Shkruaj arsyen e refuzimit (3–500 karaktere).',400);if(!['ne_pritje','konfirmuar','ne_pergatitje','gati','derguar','perfunduar','refuzuar'].includes(status)||!/^\d+$/.test(String(id)))return reply('Të dhëna të pavlefshme.',400);if(!process.env.DATABASE_URL)return reply('Databaza mungon.',503);const sql=neon(process.env.DATABASE_URL);const current=await sql`SELECT status,address FROM orders WHERE id=${id}`;if(!current.length)return reply('Porosia nuk u gjet.',404);if((status==="derguar"&&!current[0].address.startsWith("delivery:")&&current[0].status!==status)||!canTransition(current[0].status,status))return reply('Kalimi i statusit nuk lejohet.',409);if(current[0].status===status)return reply('Statusi është tashmë i përditësuar.');const rows=await sql`UPDATE orders SET status=${status}, rejection_reason=CASE WHEN ${status}='refuzuar' THEN ${rejectionReason} ELSE rejection_reason END WHERE id=${id} AND status=${current[0].status} RETURNING id`;return rows.length?reply('Statusi u ndryshua.'):reply('Statusi ndryshoi ndërkohë. Rifresko.',409)}catch{return reply('Gabim në databazë.',500)}}
