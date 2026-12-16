'use client';
import {useEffect,useRef,useState} from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
export default function DeliveryMap({onChange}:{onChange:(p:{lat:number;lng:number})=>void}){
 const host=useRef<HTMLDivElement>(null), map=useRef<L.Map|null>(null), marker=useRef<L.Marker|null>(null), callback=useRef(onChange);callback.current=onChange;
 const [message,setMessage]=useState('Preke hartën për të zgjedhur adresën.');
 function pick(p:L.LatLng){if(!map.current)return;if(!marker.current){marker.current=L.marker(p,{draggable:true,icon:L.divIcon({className:'delivery-pin',html:'●',iconSize:[30,30],iconAnchor:[15,15]})}).addTo(map.current);marker.current.on('dragend',()=>pick(marker.current!.getLatLng()));}else marker.current.setLatLng(p);callback.current({lat:p.lat,lng:p.lng});setMessage('Lokacioni u zgjodh. Mund ta lëvizësh pin-in.');}
 useEffect(()=>{if(!host.current)return;const m=L.map(host.current).setView([42.6629,21.1655],13);map.current=m;L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'&copy; OpenStreetMap contributors',maxZoom:19}).addTo(m);m.on('click',e=>pick(e.latlng));return()=>{m.remove();map.current=null;marker.current=null}},[]);
 return <div className="wide-field"><div ref={host} style={{height:280,width:'100%',borderRadius:8,zIndex:0}}/><button type="button" onClick={()=>{if(!navigator.geolocation){setMessage('GPS nuk është i disponueshëm.');return}navigator.geolocation.getCurrentPosition(p=>{const point=L.latLng(p.coords.latitude,p.coords.longitude);map.current?.setView(point,17);pick(point)},()=>setMessage('GPS nuk u lejua. Zgjidh lokacionin në hartë.'),{timeout:10000,enableHighAccuracy:true})}}>Përdor lokacionin tim</button><small role="status">{message}</small></div>
}
