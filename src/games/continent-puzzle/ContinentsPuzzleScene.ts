import { MapPuzzleScene } from '../../scenes/MapPuzzleScene';
import { continentsMap } from './index';
export class ContinentsPuzzleScene extends MapPuzzleScene {
  constructor() {
    super('ContinentsPuzzle', continentsMap);
  }
}
