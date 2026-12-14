import {type Activity,at,board,button,canvas,glyph,repeat,scene,text,shuffle} from '../../ui/discovery';
const patterns=[
 ['▲','●'],['🐈','🐈','🐕'],['1','2','3'],['🔴','🟨','🔷'],['+','−','−'],['🍓','🍊','🍓','🍇'],['1','1','2','2']
];
export function create():Activity{
 let round=0,n=0,hint=false;
 const choices=patterns.map(p=>shuffle([...new Set(p)]));
 return {
  render(){
    const pattern=patterns[round]!;
    const art=scene()+`<path d="M0 269H720" stroke="#183952" stroke-width="10"/>`+glyph(80,201,'🚂',121)+repeat(8,i=>{
      const known=i<5+n,symbol=known?pattern[i%pattern.length]!:'?';
      return at(164+i*70,198,`<rect x="-30" y="-40" width="61" height="82" rx="11" stroke="#183952" stroke-width="4" fill="${known?'#fff6d8':i===5+n?'#ffda60':'#fff'}"/><circle cy="55" r="10" fill="#2b3c58"/>`+glyph(0,0,symbol,36));
    })+text(360,77,n===3?'All aboard!':hint?'Look at the repeating group':'What comes next?',31);
    const tools=n===3?button('next','Next train'):choices[round]!.map(symbol=>button('symbol'+symbol,`<span style="font-size:38px">${symbol}</span>`)).join('');
    return board('Finish the train by repeating its pattern.',canvas(art,'Pattern train'),tools,hint?`<p class="ag-note">Repeat • ${pattern.join(' ')}</p>`:'');
  },
  act(action,ctx){
   const pattern=patterns[round]!;
   if(action==='next'){round=(round+1)%patterns.length;n=0;hint=false;}
   if(action.startsWith('symbol')&&n<3){hint=action.slice(6)!==pattern[(5+n)%pattern.length];if(!hint){n++;ctx.tone(320+n*94);}}
  }
 };
}
