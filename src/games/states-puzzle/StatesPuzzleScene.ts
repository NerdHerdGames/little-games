import { MapPuzzleScene } from '../../scenes/MapPuzzleScene';
import { statesMap } from './view';
export class StatesPuzzleScene extends MapPuzzleScene {
  constructor() {
    super('StatesPuzzle', statesMap);
  }
}
