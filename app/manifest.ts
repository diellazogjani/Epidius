import type {MetadataRoute} from 'next';
export default function manifest():MetadataRoute.Manifest{return {name:'Epidius Food & Dining',short_name:'Epidius',start_url:'/menu',scope:'/',display:'standalone',background_color:'#f6f2e9',theme_color:'#242820',icons:[{src:'/icon-192.png',sizes:'192x192',type:'image/png'},{src:'/icon-512.png',sizes:'512x512',type:'image/png'}]}}
