import { mapRules } from '../../core/mapPuzzle';
import { STATES } from './data';
export {
  containsPoint,
  AUTO_PLACE_AFTER_ATTEMPTS,
  type PuzzleProgress as StatesPuzzle,
} from '../../core/mapPuzzle';
export const {
  start: createStatesPuzzle,
  page: statePage,
  place: placeState,
  atPoint: stateAtPoint,
} = mapRules(STATES);
