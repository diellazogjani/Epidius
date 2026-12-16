import {menu} from './epidius-menu';

export const extras=['Sos i shtëpisë','Sos koktej','Sos jogurti','Sos djegës','Ketchup','Majonez'];
export const extraPrice=50;
export const friesPrice=100; // 3.50 € (burger + fries) - 2.50 € (burger)
export const cents=(price:string)=>Math.round(parseFloat(price)*100);
export const euro=(n:number)=>(n/100).toFixed(2)+' €';
type Dish=(typeof menu)[number];

const qebapaBase=menu.find(d=>d.id==='19')!;
export const qebapaOptions=[
  {id:'19-3',pieces:3},
  {id:'20',pieces:5},
  {id:'19-7',pieces:7},
  {id:'21',pieces:10}
].map(p=>({...qebapaBase,id:p.id,name:'Qebapa '+p.pieces+' copë',price:euro(cents(qebapaBase.price)*p.pieces)}));

const lacinBase=menu.find(d=>d.id==='50')!;
export const lacinOptions=[
  {id:'50-limon',name:'Laçin – Limon'},
  {id:'50-mandarine',name:'Laçin – Mandarinë'},
  {id:'50-shege',name:'Laçin – Shegë'}
].map(p=>({...lacinBase,...p}));

// Keep all original menu prices and categories; only the requested cards change.
export const menuDishes: Dish[]=menu.flatMap(d=>{
  if(d.name==='EXTRA'||['9','20','21'].includes(d.id))return [];
  if(d.id==='19')return [{...d,name:'Qebapa',price:d.price+' / copë',desc:'Zgjidh 3, 5, 7 ose 10 copë.'}];
  if(d.id==='50')return lacinOptions;
  return [d];
});
export const dishes: Dish[]=[...menuDishes.filter(d=>d.id!=='19'),...qebapaOptions];

// Only suitable fast-food dishes without included fries can add a portion.
// Sandwiches already come with fries according to their menu category.
export function canAddFries(d:Dish){
  return d.cat==='Burger & Fast Food'&&d.id!=='22'&&!/pomfrit/i.test(d.desc);
}
export type Line={id:string;quantity:number;extras:string[];fries?:boolean};

export function validLine(value:unknown):value is Line{
  if(!value||typeof value!=='object')return false;
  const l=value as Line;
  const d=dishes.find(d=>d.id===l.id);
  return !!d&&Number.isInteger(l.quantity)&&l.quantity>=1&&l.quantity<=99&&
    Array.isArray(l.extras)&&new Set(l.extras).size===l.extras.length&&l.extras.every(x=>extras.includes(x))&&
    !(d.cat.startsWith('Pije')&&l.extras.length)&&
    (l.fries===undefined||typeof l.fries==='boolean')&&(!l.fries||canAddFries(d));
}
export function unitPrice(l:Line){
  const d=dishes.find(d=>d.id===l.id);
  return d?cents(d.price)+l.extras.length*extraPrice+(l.fries&&canAddFries(d)?friesPrice:0):0;
}
export function lineTotal(l:Line){return unitPrice(l)*l.quantity}
