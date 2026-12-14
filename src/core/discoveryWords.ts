import {type Activity,board,button,canvas,glyph,pickIndex,scene,shuffle,tag,text, type Season} from '../ui/discovery';

export interface WordCard {answer:string; symbol:string; clue:string; place?:Season; object?:string}

export function buildWords(cards:WordCard[],sentence=false):Activity{
 let current=0,count=0,hint=false,wrong=false;
 const solutions=cards.map(card=>card.answer.split(sentence?' ':''));
 const letters=solutions.map(words=>shuffle(words.map((_,i)=>i)));
 const used:number[]=[];
 function reset(){count=0;hint=false;wrong=false;used.length=0;}
 return {
 render(ctx){
   const {answer,clue,symbol,place,object}=cards[current]!;
   const pieces=solutions[current]!;
   const complete=count===pieces.length;
   const art=scene(place)+
    (complete?`<g>${ctx.reducedMotion?'':'<animateTransform attributeName="transform" type="translate" values="-32 0;18 -18;0 0" dur=".9s" repeatCount="1"/>'}
    ${glyph(object?240:360,183,symbol,167)}${object?glyph(476,190,object,147):''}</g>`:
    `<rect x="158" y="77" width="405" height="182" rx="40" fill="#ffe696" stroke="#223859" stroke-width="6"/>${glyph(360,165,'🎁',133)}`)
    +tag(360,45,complete?'Made it!':hint?answer:clue,600)
    +`<rect x="24" y="277" width="672" height="72" rx="24" fill="#fffdfa" stroke="#203856" stroke-width="4"/>`+
    text(360,326,pieces.map((piece,i)=>i<count?piece:'___').join('  ')+(complete&&sentence?'.':''),sentence?36:47);
    const tools=complete?button('next',sentence?'Next story':'Next word'):letters[current]!.map(i=>used.includes(i)?'':button('letter'+i,`<strong style="font-size:1.45em">${pieces[i]}</strong>`)).join('');
    const feedback=wrong?'Try another card. The hint shows the order.':sentence?'Arrange the word cards to tell a tiny story.':'Build the secret word from the clue.';
    return board(complete?answer+(sentence?'.':'!'):feedback,canvas(art,complete?answer:clue),tools,`<div class="ag-tools">${button('hint',hint?'Hide hint':'Show hint',hint)}${button('again','Clear cards')}</div>`);
 },
 act(action,ctx){
   if(action==='hint')hint=!hint;
   if(action==='again')reset();
   if(action==='next'){current=(current+1)%cards.length;reset();}
   const picked=pickIndex(action,'letter');
   const word=solutions[current]!;
   if(!word[picked]||used.includes(picked))return;
   wrong=word[picked]!==word[count];
   if(!wrong){used.push(picked);count++;ctx.tone(370+count*94,.19);}
 }
 };
}
