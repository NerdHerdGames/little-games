export const toppings = ['Pepperoni', 'Mushroom', 'Olive', 'Basil', 'Pepper', 'Pineapple'] as const;
export type Topping = (typeof toppings)[number];
export type Amounts = Partial<Record<Topping, number>>;
export interface Recipe {
  name: string;
  amounts: Amounts;
  slices: 4 | 6 | 8;
}
export const recipes: readonly Recipe[] = [
  { name: 'Pepperoni Pie', amounts: { Pepperoni: 4 }, slices: 4 },
  { name: 'Forest Feast', amounts: { Mushroom: 3, Basil: 3 }, slices: 6 },
  { name: 'Sunny Island', amounts: { Pineapple: 4, Pepper: 4 }, slices: 8 },
  { name: 'Garden Party', amounts: { Basil: 2, Pepper: 2, Olive: 2 }, slices: 6 },
  { name: 'Little Deli', amounts: { Pepperoni: 4, Mushroom: 2, Olive: 2 }, slices: 4 },
  { name: 'Rainbow Pie', amounts: { Pepper: 3, Basil: 3, Pineapple: 3 }, slices: 8 },
];
export interface Spot {
  x: number;
  y: number;
}
export interface Piece extends Spot {
  type: Topping;
}
export interface Pizza {
  rolled: number;
  sauce: number;
  cheese: boolean;
  pieces: readonly Piece[];
  baked: boolean;
  cuts: number;
  slices: 4 | 6 | 8;
  served: boolean;
}
export const createPizza = (slices: 4 | 6 | 8 = 4): Pizza => ({
  rolled: 0,
  sauce: 0,
  cheese: false,
  pieces: [],
  baked: false,
  cuts: 0,
  slices,
  served: false,
});

export function stage(p: Pizza) {
  if (p.served) return 'served';
  if (p.rolled < 3) return 'roll';
  if (p.sauce < 3) return 'sauce';
  if (!p.cheese) return 'cheese';
  if (!p.baked) return 'toppings';
  if (p.cuts < p.slices / 2) return 'cut';
  return 'serve';
}
export const count = (pieces: readonly Piece[], type: Topping) =>
  pieces.filter((t) => t.type === type).length;
export function canBake(p: Pizza, recipe?: Recipe) {
  if (stage(p) !== 'toppings') return false;
  return !recipe || toppings.every((t) => count(p.pieces, t) === (recipe.amounts[t] ?? 0));
}

// Four quarters first, then fill the spaces between, leaving room at the center.
function ring(radius: number, steps: number, offset: number) {
  return Array.from({ length: steps }, (_, i) => {
    const angle = (i * 2 * Math.PI) / steps + offset;
    return { x: Math.round(Math.cos(angle) * radius), y: Math.round(Math.sin(angle) * radius) };
  });
}
const slots = [
  ...ring(111, 4, Math.PI / 4),
  ...ring(111, 4, 0),
  ...ring(54, 4, 0),
  { x: 0, y: 0 },
  ...ring(137, 8, Math.PI / 8),
];

export const capacity = 13;
export function add(p: Pizza, type: Topping, recipe?: Recipe, spot?: Spot): Pizza {
  if (stage(p) !== 'toppings' || p.pieces.length >= capacity) return p;
  if (recipe && count(p.pieces, type) >= (recipe.amounts[type] ?? 0)) return p;
  const fits = ({ x, y }: Spot) =>
    Math.hypot(x, y) <= 140 &&
    p.pieces.every((other) => Math.hypot(other.x - x, other.y - y) >= 43);
  let target = spot ?? slots.find(fits);
  if (!target && !spot) {
    // A custom layout may use every standard spot. Look for another gap.
    for (let y = -130; y <= 130 && !target; y += 10)
      for (let x = -130; x <= 130; x += 10)
        if (fits({ x, y })) {
          target = { x, y };
          break;
        }
  }
  return target && fits(target)
    ? { ...p, pieces: [...p.pieces, { type, x: target.x, y: target.y }] }
    : p;
}

export function advance(p: Pizza, action: string, recipe?: Recipe): Pizza {
  switch (stage(p)) {
    case 'roll':
      return action === 'roll' ? { ...p, rolled: p.rolled + 1 } : p;
    case 'sauce':
      return action === 'sauce' ? { ...p, sauce: p.sauce + 1 } : p;
    case 'cheese':
      return action === 'cheese' ? { ...p, cheese: true } : p;
    case 'toppings':
      if (!recipe && action === 'slices')
        return { ...p, slices: p.slices === 4 ? 6 : p.slices === 6 ? 8 : 4 };
      return action === 'bake' && canBake(p, recipe) ? { ...p, baked: true } : p;
    case 'cut':
      return action === 'cut' ? { ...p, cuts: p.cuts + 1 } : p;
    case 'serve':
      return action === 'serve' ? { ...p, served: true } : p;
    default:
      return p;
  }
}
export function sample(recipe: Recipe) {
  let p: Pizza = { ...createPizza(recipe.slices), rolled: 3, sauce: 3, cheese: true };
  for (const t of toppings)
    for (let i = 0; i < (recipe.amounts[t] ?? 0); i++) p = add(p, t, recipe);
  return { ...p, baked: true };
}
