// Clockwise positions on a traditional twelve-part classroom paint wheel.
export const paints = [
  { name: 'Red', hex: '#f34550', mark: '●' },
  { name: 'Red-orange', hex: '#ff5b26', mark: '●★' },
  { name: 'Orange', hex: '#ff9021', mark: '★' },
  { name: 'Yellow-orange', hex: '#ffb819', mark: '▲★' },
  { name: 'Yellow', hex: '#ffe132', mark: '▲' },
  { name: 'Yellow-green', hex: '#a3d639', mark: '▲♥' },
  { name: 'Green', hex: '#2eb967', mark: '♥' },
  { name: 'Blue-green', hex: '#00b2ae', mark: '■♥' },
  { name: 'Blue', hex: '#3384f5', mark: '■' },
  { name: 'Blue-purple', hex: '#6459df', mark: '■◆' },
  { name: 'Purple', hex: '#a05bd6', mark: '◆' },
  { name: 'Red-purple', hex: '#d73791', mark: '●◆' },
] as const;
export type Color = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;
export const primary: Color[] = [0, 4, 8];
export const secondary: Color[] = [2, 6, 10];
export const tertiary: Color[] = [1, 3, 5, 7, 9, 11];
export const ingredients = [...primary, ...secondary];
export const wheelOrder = [...ingredients, ...tertiary];
export const families = ['Primary', 'Secondary', 'Tertiary'] as const;
export const family = (id: Color) => families[id % 4 === 0 ? 0 : id % 2 === 0 ? 1 : 2];
export const name = (id: Color) => paints[id].name;
export const isColor = (id: number): id is Color =>
  Number.isInteger(id) && id >= 0 && id < paints.length;

export function recipe(id: Color): [Color, Color] | undefined {
  if (primary.includes(id)) return;
  const step = secondary.includes(id) ? 2 : 1;
  const left = ((id + 12 - step) % 12) as Color;
  const right = ((id + step) % 12) as Color;
  return primary.includes(left) ? [left, right] : [right, left];
}
export function explain(id: Color): string {
  const pair = recipe(id);
  if (!pair) return `${name(id)} is a primary color. It’s a starting paint!`;
  return `${name(id)} is ${family(id).toLowerCase()}. ${name(pair[0])} and ${name(pair[1])} make ${name(id)}.`;
}
export const extras = {
  Brown: '#96603e',
  Olive: '#878635',
  Plum: '#74486f',
  Russet: '#b84d39',
  Teal: '#267c81',
};
export type Blend = Color | keyof typeof extras;

// Classroom recipes take priority. Free play with other combinations
// approximates close shades on the wheel and more distant hues as earth tones.
export function mix(a: Color, b: Color): Blend {
  if (a === b) return a;
  const clockwise = (b - a + 12) % 12;
  const start = clockwise <= 6 ? a : b;
  const distance = Math.min(clockwise, 12 - clockwise);
  const center = (start + distance / 2) % 12;
  if (distance <= 2 || (distance === 4 && primary.includes(a) && primary.includes(b))) {
    return (Math.round(center) % 12) as Color;
  }
  if (distance >= 5) return 'Brown';
  if (center < 2 || center >= 11) return 'Russet';
  if (center < 6) return 'Olive';
  return center < 9 ? 'Teal' : 'Plum';
}

export const activities = {
  free: ['Free Mix', 'Try your own recipes', '#a3eadc'],
  guess: ['Guess the Color', 'What will these make?', '#ffda85'],
  make: ['Make the Color', 'Find the missing paints', '#ffbabe'],
  wheel: ['Color Wheel', 'Fill the wheel together', '#b8d9ff'],
  sort: ['Color Sorting', 'Find each paint’s family', '#dac6ff'],
  shop: ['Color Shop', 'Paint a seaside town', '#c3e89b'],
} as const;
export type Mode = keyof typeof activities;
export const orders = [
  { animal: 'Frog', item: 'bike', color: 6 },
  { animal: 'Fox', item: 'house', color: 2 },
  { animal: 'Octopus', item: 'submarine', color: 10 },
  { animal: 'Parrot', item: 'boat', color: 7 },
] as const;
export const levels = ['One missing', 'Two missing', 'Tertiary'] as const;
const sortOrder: Color[] = [2, 8, 5, 0, 10, 7, 3, 4, 6, 11, 1, 9];

export class Lab {
  mode: Mode = 'free';
  level = 0;
  round = 0;
  chosen: Color[] = [];
  discovered = [...primary];
  result: Blend | undefined;
  message = '';
  done = false;
  painted = false;
  exploring: Color | undefined;

  start(mode: Mode, level = 0): void {
    this.mode = mode;
    this.level = level;
    this.round = 0;
    this.reset();
  }
  get order() {
    return orders[this.round % orders.length]!;
  }
  get target(): Color {
    if (this.mode === 'shop') return this.order.color;
    if (this.mode === 'wheel') return wheelOrder[this.round]!;
    if (this.mode === 'sort') return sortOrder[this.round % sortOrder.length]!;
    const deck = this.level === 2 ? tertiary : secondary;
    return deck[this.round % deck.length]!;
  }
  get fixed(): boolean {
    return this.mode === 'make' && this.level === 0;
  }
  get palette(): Color[] {
    if (this.mode === 'free') return this.discovered;
    if (this.mode === 'guess') {
      const deck = this.level === 2 ? tertiary : secondary;
      // Rotate the answer position again each time the deck repeats.
      const offset = (this.round * 2 + 1 + Math.floor(this.round / deck.length)) % 3;
      return [0, 1, 2].map((i) => deck[(this.round + deck.length - offset + i) % deck.length]!);
    }
    return tertiary.includes(this.target) ? ingredients : primary;
  }
  get single(): boolean {
    return this.mode === 'wheel' && primary.includes(this.target);
  }
  get completeWheel(): boolean {
    return this.mode === 'wheel' && this.round === 11 && this.done;
  }
  get prompt(): string {
    switch (this.mode) {
      case 'free':
        return 'Pick two paints to mix!';
      case 'guess':
        return `What do ${name(this.chosen[0]!)} and ${name(this.chosen[1]!)} make?`;
      case 'make':
        return this.fixed
          ? `What goes with ${name(this.chosen[0]!)} to make ${name(this.target)}?`
          : `Can you make ${name(this.target)}?`;
      case 'shop':
        return `${this.order.animal} wants a ${name(this.target).toLowerCase()} ${this.order.item}.`;
      case 'wheel':
        return this.completeWheel
          ? 'Tap a color to explore!'
          : this.single
            ? `Find ${name(this.target)}.`
            : `Mix ${name(this.target)}.`;
      case 'sort':
        return `Where does ${name(this.target)} belong?`;
    }
  }
  reset(): void {
    this.done = false;
    this.painted = false;
    this.result = undefined;
    this.exploring = undefined;
    this.message = '';
    this.chosen = [];
    if (this.mode === 'guess' || this.fixed) {
      const pair = recipe(this.target)!;
      this.chosen = this.fixed ? [pair[this.round % 2]!] : pair;
    }
  }
  next(): void {
    if (!this.done || (this.mode === 'shop' && !this.painted)) return;
    if (this.mode !== 'free') this.round++;
    if (this.mode === 'wheel' && this.round === 12) this.round = 0;
    this.reset();
  }
  choose(id: Color): void {
    if (this.completeWheel) {
      this.exploring = id;
      this.message = explain(id);
      return;
    }
    if (this.done || !this.palette.includes(id) || this.mode === 'sort') return;
    if (this.mode === 'guess') {
      this.result = this.target;
      this.done = true;
      this.message =
        (id === this.target ? 'You got it! ' : `You picked ${name(id)}. `) + explain(this.target);
    } else if (this.single) {
      this.done = id === this.target;
      this.message = this.done ? explain(id) : `That’s ${name(id)}. Find ${name(this.target)}.`;
    } else {
      if (this.result !== undefined) this.reset();
      if (this.chosen.length === 2) this.chosen.pop();
      this.chosen.push(id);
      this.message = '';
    }
  }
  combine(): void {
    const [a, b] = this.chosen;
    if (this.done || a === undefined || b === undefined || this.mode === 'guess') return;
    this.result = mix(a, b);
    const outcome = typeof this.result === 'number' ? name(this.result) : this.result;
    this.message = `${name(a)} and ${name(b)} make ${outcome}.`;
    this.done = this.mode === 'free' || this.result === this.target;
    if (!this.done) {
      const [first, second] = recipe(this.target)!;
      this.message += ` Try ${name(first)} and ${name(second)}.`;
    } else if (this.mode === 'shop') this.message += ` Tap the ${this.order.item} to paint it!`;
    else if (typeof this.result === 'number') {
      if (this.mode === 'free' && !this.discovered.includes(this.result))
        this.discovered.push(this.result);
      this.message += ` ${outcome} is ${family(this.result).toLowerCase()}.`;
    }
  }
  sort(group: string): void {
    if (this.mode !== 'sort' || this.done) return;
    this.done = family(this.target) === group;
    const groupName = family(this.target);
    const reasons = {
      Primary: 'It’s a starting paint.',
      Secondary: 'Mix two primary colors.',
      Tertiary: 'Mix a primary with a neighboring secondary.',
    };
    this.message = this.done
      ? `${name(this.target)} is ${groupName.toLowerCase()}! ${reasons[groupName]}`
      : `Try the ${groupName.toLowerCase()} basket.`;
  }
  paint(): void {
    if (this.mode !== 'shop' || !this.done) return;
    this.painted = true;
    this.message = `Thank you! ${this.order.animal} loves the ${name(this.target).toLowerCase()} ${this.order.item}!`;
  }
}
