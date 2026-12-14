import Phaser from 'phaser';
import { GameLibrary, type Shelf } from '../core/GameLibrary';
import { goToScene } from '../core/SceneTransitions';
import { actions, preferences } from '../core/services';
import { CATEGORIES, MORE_PLACES, GAMES, type GameDefinition } from '../games/registry';
import { ActionMenu } from '../ui/ActionMenu';
import { gameShelf, morePlaces, townHome, townSettings } from '../ui/TownView';

function isShelf(action: string): action is Shelf {
  return (
    Object.hasOwn(CATEGORIES, action) ||
    action === 'all' ||
    action === 'recent' ||
    action === 'favorites'
  );
}

export class GameHubScene extends Phaser.Scene {
  private menu!: ActionMenu;
  private readonly library = new GameLibrary();
  // Phaser keeps this scene instance between games. A fresh app launch always starts in town.
  private page: 'home' | 'settings' | 'places' | Shelf = 'home';
  private origin = '';
  private townScroll = 0;
  private placesScroll = 0;
  private resumeAction = '';
  private resumeScroll = 0;
  private leaving = false;

  constructor() {
    super('GameHub');
  }

  create(): void {
    this.leaving = false;
    this.menu = new ActionMenu(actions, 'town-hub', 'Little Games');
    this.render(this.resumeAction, this.resumeScroll);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.menu.destroy());
  }

  update(): void {
    if (this.leaving) return;
    if (actions.wasPressed('cancel')) return this.back();
    const action = this.menu.readActivation();
    if (action) this.activate(action);
  }

  private render(focus = '', scroll = 0): void {
    const { muted, reducedMotion } = preferences.current;
    const root = this.menu.root;
    root.classList.toggle('town-still', reducedMotion);
    if (this.page === 'home') this.menu.setContent(townHome(muted));
    else if(this.page==='places')this.menu.setContent(morePlaces(muted));
    else if (this.page === 'settings') this.menu.setContent(townSettings(preferences.current));
    else this.menu.setContent(gameShelf(this.page, this.library, muted, Object.hasOwn(MORE_PLACES,this.page)));
    root.scrollTop = scroll;
    if (focus) {
      const target =
        root.querySelector<HTMLButtonElement>(`[data-action="${focus}"]`) ??
        root.querySelector('button');
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: 'nearest' });
    }
  }

  private back(): void {
    if (this.page === 'home') return;
    if(Object.hasOwn(MORE_PLACES,this.page)){
      const selected=this.page;
      this.page='places';
      return this.render(selected,this.placesScroll);
    }
    this.page = 'home';
    this.render(this.origin, this.townScroll);
  }

  private activate(action: string): void {
    const root = this.menu.root;
    if (action === 'back') return this.back();
    if (action === 'mute' || action === 'mute-setting' || action === 'motion') {
      if (action === 'motion') preferences.toggleReducedMotion();
      else preferences.toggleMute();
      return this.render(action, root.scrollTop);
    }
    if (action === 'surprise') {
      return this.play(GAMES[Math.floor(Math.random() * GAMES.length)]!, action);
    }
    if (action === 'places'||action === 'settings' || action === 'library' || isShelf(action)) {
      if (this.page === 'home') {
        this.origin = action;
        this.townScroll = root.scrollTop;
      }
      if(this.page==='places')this.placesScroll=root.scrollTop;
      this.page = action === 'library' ? 'all' : action;
      return this.render('back');
    }

    const [operation, id] = action.split(':');
    const game = GAMES.find((candidate) => candidate.id === id);
    if (!game) return;
    if (operation === 'play') return this.play(game, action);
    if (operation === 'star') {
      this.library.toggleFavorite(game);
      if (this.page === 'favorites') return this.render('back');
      root
        .querySelector(`[data-action="${action}"]`)
        ?.setAttribute('aria-pressed', String(this.library.isFavorite(game)));
    }
  }

  private play(game: GameDefinition, action: string): void {
    this.leaving = true;
    this.menu.root.inert = true;
    this.resumeAction = action;
    this.resumeScroll = this.menu.root.scrollTop;
    this.library.recordPlay(game);
    goToScene(this, game.sceneKey,game.sceneKey==='Activity'?{id:game.id}:undefined);
  }
}
