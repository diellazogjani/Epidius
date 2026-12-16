import Pwa from './Pwa';
import type {Metadata} from 'next';
import './globals.css';
export const metadata:Metadata={title:'Epidius | Food & Dining',description:'Zbulo menunë dhe konceptin e Epidius.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="sq"><body><Pwa/>{children}</body></html>}
