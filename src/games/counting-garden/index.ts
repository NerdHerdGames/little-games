import {type Activity, board,button,canvas,glyph,repeat,scene,tag} from '../../ui/discovery';
const crops=['🥕','🥔','🌽'];
export function create():Activity{
 let round=0,counted=false,hint='';
 const beds=Array<number>(6).fill(0);
 const reset=()=>{round=(round+1)%6;beds.fill(0);hint='';counted=false;};
 const total=()=>beds.filter(n=>n>0).length;
 const picked=()=>beds.filter(n=>n===3).length;
 const goal=()=>[3,1,5,2,6,4][round]!;
 function tend(i:number){
  const state=beds[i]!;
  if(state===0&&total()<goal())beds[i]=1;
  else if(state===1)beds[i]=2;
  else if(state===2&&counted)beds[i]=3;
 }
 return {
  render(){
   const crop=crops[round%3]!,planted=total(),flowers=beds.filter(n=>n===2).length;
   const complete=picked()===goal();
   const prompt=complete?'Basket full! Choose a new order.':planted<goal()?`Plant ${goal()} seeds. Tap empty plots.`:flowers<goal()&&!counted?'Tap each sprout to water it.':counted?'Tap each vegetable to harvest it.':hint||'Count the flowers. How many?';
   const art=scene()+repeat(6,i=>{
     const x=157+i%3*147,y=133+Math.floor(i/3)*133;
     const symbol=['➕','🌱',counted?crop:'🌼','✓'][beds[i]!]!;
     return `<ellipse cx="${x}" cy="${y+26}" rx="63" ry="31" fill="#a1512c" stroke="#753b24" stroke-width="4"/>`+glyph(x,y,symbol,69);
   })+glyph(620,220,'🧺',126)+tag(618,310,picked()+' / '+goal(),133);
   const controls=complete?button('next','Next order'):flowers===goal()&&!counted?repeat(6,i=>button('count'+i,String(i+1))):`<div class="ds-wide">Order • ${goal()} ${crop}</div>`+button('help',planted<goal()?'Plant a seed':counted?'Harvest one':'Water a sprout');
   return board(prompt,canvas(art,'Six garden plots',true),controls);
  },
  act(action,ctx){
   if(action==='next')reset();
   if(action==='help'){const i=beds.indexOf(total()<goal()?0:counted?2:1);if(i>=0)tend(i);}
   if(action.startsWith('count')){if(Number(action.slice(5))+1===goal()){counted=true;ctx.tone(680);} else hint='Count again. Look for every flower.';}
  },
  point(x,y,phase,ctx){
    if(phase!=='start')return;
    const col=Math.round((x*720-157)/147),row=Math.round((y*360-133)/133);
    if(col>=0&&col<3&&row>=0&&row<2){tend(row*3+col);ctx.refresh();}
  }
 };
}
