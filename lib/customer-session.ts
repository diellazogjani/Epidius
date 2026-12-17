import {neon} from '@neondatabase/serverless';
import {createHash} from 'node:crypto';
import {cookies} from 'next/headers';
export const hashToken=(v:string)=>createHash('sha256').update(v).digest('hex');
export const db=()=>neon(process.env.DATABASE_URL!);
export async function customer(){const token=(await cookies()).get('epidius_session')?.value;if(!token)return null;const rows=await db()`SELECT c.id,c.name,c.email,c.phone FROM customers c JOIN customer_sessions s ON s.customer_id=c.id WHERE s.token_hash=${hashToken(token)} AND s.expires_at>now()`;return rows[0]||null;}
