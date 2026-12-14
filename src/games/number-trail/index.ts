import {type Activity, board,button,canvas,glyph,options,pickIndex,repeat,sky,tag,text} from '../../ui/discovery';
import type {Letter,Point} from '../alphabet-tracing/letters';
import {pointAt,startTrace,tracePoint} from '../alphabet-tracing/rules';

const names=['zero','one','two','three','four','five','six','seven','eight','nine'];

// Keep strokes in the same coordinate system as the alphabet tracing rules.
function line(...pairs:number[]):Point[]{
 return Array.from({length:pairs.length/2},(_,i)=>({x:pairs[i*2]!,y:pairs[i*2+1]!}));
}
function arc(cx:number,cy:number,rx:number,ry:number,start:number,sweep:number):Point[]{
 return Array.from({length:37},(_,i)=>{
   const a=(start+i*sweep/36)*Math.PI/180;
   return {x:cx+rx*Math.cos(a),y:cy+ry*Math.sin(a)};
 });
}
const paths=[
 [arc(230,180,94,125,-90,-360)],
 [line(152,113,230,55,230,305)],
 [[...arc(224,132,86,77,180,221),...line(138,305,320,305)]],
 [[...arc(223,118,86,63,210,240),...arc(223,243,92,62,-90,232)]],
 [line(263,55,128,222,328,222),line(263,55,263,305)],
 [[...line(303,55,159,55,149,174),...arc(224,221,98,84,-141,299)]],
 [[...line(282,55,224,99,183,143),...arc(230,222,92,83,216,-360)]],
 [line(139,55,327,55,181,305)],
 [[...arc(230,117,81,62,90,360),...arc(230,242,91,63,-90,-360)]],
 [[...arc(230,135,90,80,34,-360),...line(268,235,183,305)]]
];
export const digits:Letter[]=paths.map((strokes,i)=>({letter:String(i),strokes,name:names[i]!,sound:'',example:''}));
export function create():Activity{
 let n=1,state=startTrace(),quiz=false,clue='';
 function choose(num:number){n=num;state=startTrace();clue='';}
 return {
 render(){
 const digit=digits[n]!,done=state.complete;
 const drawing=digit.strokes.map((stroke,i)=>{
   const points=stroke.map(p=>p.x+','+p.y).join(' ');
   const length=i<state.stroke?'2000':i===state.stroke?String(state.distance):'0';
   return `<g fill="none" stroke-linejoin="round" stroke-linecap="round"><polyline points="${points}" stroke="#fff" stroke-width="57"/><polyline points="${points}" stroke="#bbd4e3" stroke-width="41"/><polyline points="${points}" stroke="#417196" stroke-width="6" stroke-dasharray="3 14"/><polyline points="${points}" stroke="#177dab" stroke-width="39" stroke-dasharray="${length} 2000"/></g>`;
 }).join('');
 const marker=done?'':pointAt(digit.strokes[state.stroke]!,state.distance);
 const dot=marker?`<circle cx="${marker.x}" cy="${marker.y}" r="34" fill="#ffde58" stroke="#183952" stroke-width="5"/>`:'';
 const stars=repeat(n,i=>glyph(quiz?240+i%3*120:468+i%3*83,(quiz?88:136)+Math.floor(i/3)*77,'⭐',62));
 const art=quiz?stars+(n===0?text(360,181,'No stars',42):''):drawing+dot+tag(555,57,n+' • '+names[n]!)+stars;
 return board(quiz?clue||'How many stars? Tap the number.':done?`You traced ${digit.name}!`:'Start on the dot. Trace along the trail.',canvas(sky('#bde8ff','#b6edcd')+art,quiz?'Star counting':'Trace '+digit.name,!quiz),options(names.map((_,i)=>String(i)),quiz?-1:n),`<div class="ag-tools">${button('again',quiz?'New stars':'Trace again')}${button('next','Next →')}${button('switch',quiz?'Trace numbers':'Count stars')}</div>`);
 },
 act(action,ctx){
  const picked=pickIndex(action);
  if(action==='switch'){quiz=!quiz; choose(quiz?Math.floor(Math.random()*10):n);}
  if(action==='again')choose(quiz?(n+3)%10:n);
  if(action==='next')choose((n+1)%10);
  if(digits[picked]){
   if(!quiz)choose(picked);
   else if(picked===n){ctx.tone(720);clue=`Yes, ${names[n]}! Tap Next for more.`;}
   else clue='Count each star once. Have another go!';
  }
 },
 point(x,y,phase,ctx){
  if(quiz||state.complete)return;
  const next=tracePoint(digits[n]!,state,{x:x*720,y:y*360},phase);
  if(next.stroke!==state.stroke)ctx.tone(next.complete?760:550);
  if(state.stroke!==next.stroke||state.distance!==next.distance)ctx.refresh();
  state=next;
 }
 };
}
