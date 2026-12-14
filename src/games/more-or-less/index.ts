import {type Activity,at,board,button,canvas,glyph,repeat,sky,tag} from '../../ui/discovery';
const goals=[['the same number as',0],['more than',1],['less than',-1]] as const;
export function create():Activity{
 let round=0,left=1,right=4;
 function solved(){return Math.sign(left-right)===goals[round%3]![1];}
 return {
 render(){
  const delta=Math.sign(left-right)*39;
  const pan=(x:number,y:number,n:number,side:string)=>at(x,y,
   '<path d="M-92 44L0 -42L92 44" fill="none" stroke="#183952" stroke-width="5"/><path fill="#ffbd57" stroke="#183952" stroke-width="5" d="M-96 40H96Q84 80 0 80T-96 40Z"/>'+
   repeat(n,i=>glyph((i%4)*44-66,19-Math.floor(i/4)*45,'🍊',42))+tag(0,108,side+' • '+n));
  const art=sky('#ffddeb','#e2defe')+`<path d="M286 305L360 90L434 305Z" fill="#4c8eba" stroke="#183952" stroke-width="6"/><path d="M178 ${100+delta}L542 ${100-delta}" stroke="#183952" stroke-width="12" stroke-linecap="round"/><circle cx="360" cy="100" r="19" fill="#ffdb55" stroke="#183952" stroke-width="4"/>`+pan(178,142+delta,left,'Left')+pan(542,142-delta,right,'Right')+tag(360,273,['<','=','>'][Math.sign(left-right)+1]!.replace('<','&lt;'),76);
  return board(solved()?`Yes! ${left} is ${goals[round%3]![0]} ${right}.`:`Make the left basket hold ${goals[round%3]![0]} the right.`,canvas(art,'A balance scale'),button('add','+ One orange')+button('remove','− One orange')+(solved()?button('next','Next →'):''));
 },
 act(action,ctx){
   if(action==='add')left=Math.min(8,left+1);
   if(action==='remove')left=Math.max(0,left-1);
   if(action==='next'){round++; right=round%6+1;left=round%3===2?8:0;}
   if(solved())ctx.tone(570);
 }
 };
}
