import {type Activity, at,board,button,canvas,glyph,repeat,sky,tag,text} from '../../ui/discovery';
const events=[
 ['🌞','Wake up',420],['🥣','Breakfast',450],['📚','Story time',600],['🥗','Lunch',0],['🎨','Painting',135],['🚲','Bike ride',255],['🍽️','Dinner',390],['🌙','Bedtime',510]
] as const;

function clockTime(t:number){return (Math.floor(t/60)||12)+':'+String(t%60).padStart(2,'0');}
function hand(angle:number,length:number,stroke:string,width:number){
 return `<path d="M0 10V-${length}" transform="rotate(${angle})" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round"/>`;
}
export function create():Activity{
 let round=0,time=360,hour=true;
 const goal=()=>events[round]![2];
 function setTime(t:number){time=(t+720)%720;}
 return {
  render(){
   const [symbol,event]=events[round]!,done=time===goal();
   const face=at(189,180,`<circle r="162" fill="white" stroke="#173657" stroke-width="10"/>`+
     repeat(60,i=>hand(i*6,149,'#296382',i%5?2:4))+'<circle r="141" fill="#fffdea"/>'+
     repeat(12,i=>text(Math.sin(Math.PI*i/6)*119,11-Math.cos(Math.PI*i/6)*119,String(i||12),30))+
     hand(time/2,80,'#173657',16)+hand(time*6,106,'#c55036',9)+'<circle r="10" fill="#f6b538" stroke="#173657" stroke-width="4"/>');
   const art=sky()+face+glyph(533,98,symbol,122)+tag(535,203,event,264)+text(534,292,clockTime(time),62);
   const alternate=button('hour','Short hand',hour)+button('minute','Long hand',!hour);
   const adjust=button('minus',hour?'− 1 hour':'− 5 min')+button('plus',hour?'+ 1 hour':'+ 5 min');
   return board(done?`It’s ${clockTime(time)} • ${event}!`:`Set the clock to ${clockTime(goal())} for ${event.toLowerCase()}.`,canvas(art,'Adjustable clock',true),alternate+adjust+button('next',done?'Next activity':'Try another time'));
  },
  act(action,ctx){
   if(action==='next'){round=(round+1)%events.length;hour=goal()%60===time%60;}
   if(action==='hour'||action==='minute')hour=action==='hour';
   if(action==='plus'||action==='minus'){setTime(time+(action==='plus'?1:-1)*(hour?60:5));if(time===goal())ctx.tone(720);}
  },
  point(x,y,phase,ctx){
    const dx=x*720-189,dy=y*360-180,r=Math.hypot(dx,dy);
    if(phase==='end'||r<28||r>170)return;
    const n=(Math.round(Math.atan2(dx,-dy)*6/Math.PI)+12)%12;
    setTime(hour?n*60+time%60:Math.floor(time/60)*60+n*5);
    ctx.refresh();
  }
 };
}
