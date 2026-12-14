import {type Activity,at,board,button,canvas,glyph,repeat,sky,tag,text} from '../../ui/discovery';
const list=[['🍎','apples',3,2],['🍌','bananas',4,3],['🥨','pretzels',5,5],['🍒','cherries',2,4],['🥑','avocados',6,3]] as const;
const coins=[1,5,10];
export function create():Activity{
 let round=0,packed=0;
 const wallet:number[]=[];
 const price=()=>list[round]![2]*list[round]![3];
 const total=()=>wallet.reduce((sum,value)=>sum+value,0);
 return {
  render(){
   const [symbol,name,qty,cost]=list[round]!;
   const shopping=packed<qty,done=total()===price();
   const art=sky('#ffda98','#f9eacd')+
    repeat(12,i=>at(i*60,0,`<rect x="0" y="-26" width="60" height="85" rx="25" fill="${i%2?'#fff':'#db6151'}"/>`))+
    tag(360,101,`${qty} ${name} • ${cost}¢ each`,450)+
    glyph(165,228,'🧺',164)+repeat(packed,i=>glyph(122+i%3*46,169+Math.floor(i/3)*44,symbol,49))+
    tag(171,312,`${packed} of ${qty}`)+text(474,177,`Total ${price()}¢`,31)+
    repeat(wallet.length,i=>at(347+(i%9)*37,214+Math.floor(i/9)*36,`<circle r="17" fill="#ffcf57" stroke="#945325" stroke-width="3"/>${text(0,8,String(wallet[i]),20)}`))+tag(484,316,`Paid ${total()}¢`);
   const controls=shopping?button('pack',symbol+' Pack one'):done?button('next','Next customer'):coins.map(value=>button('coin'+value,value+'¢')).join('')+button('undo','Take back coin');
   return board(shopping?'Fill the basket to match the order.':done?'Exactly right! Your customer is ready to go.':total()>price()?'A little extra. Take a coin back.':'Add coins to pay the exact total.',canvas(art,'Fruit stand'),controls);
  },
  act(action,ctx){
   if(action==='pack'&&packed<list[round]![2])packed++;
   const coin=Number(action.slice(4));
   if(action.startsWith('coin')&&coins.includes(coin)&&total()<price())wallet.push(coin);
   if(action==='undo')wallet.pop();
   if(action==='next'){round=(round+1)%list.length;packed=0;wallet.length=0;}
   if(total()===price())ctx.tone(740);
  }
 };
}
