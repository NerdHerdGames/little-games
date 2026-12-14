import {buildWords} from '../../core/discoveryWords';
export const create=()=>buildWords([
 {answer:'The dog finds a ball',symbol:'🐕',object:'⚽',clue:'🐕  I found it!  ⚽'},
 {answer:'A bird builds a nest',symbol:'🐦',object:'🪺',clue:'🐦  A home for eggs  🪺',place:'spring'},
 {answer:'The fish sees a crab',symbol:'🐟',object:'🦀',clue:'🐟  Look who is here  🦀',place:'sea'},
 {answer:'A bee visits a flower',symbol:'🐝',object:'🌸',clue:'🐝  Time for nectar  🌸',place:'spring'},
 {answer:'The monkey eats fruit',symbol:'🐒',object:'🍌',clue:'🐒  Snack time  🍌',place:'jungle'},
 {answer:'A girl flies a kite',symbol:'👧',object:'🪁',clue:'👧  A windy day  🪁'}
],true);
