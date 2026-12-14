export const flavors = ['Strawberry', 'Vanilla', 'Cocoa', 'Mint', 'Mango', 'Berry'] as const;
export const toppings = ['Sprinkles', 'Cherry', 'Fudge', 'Cream', 'Wafer', 'Hearts'] as const;
export type Flavor = (typeof flavors)[number];
export type Topping = (typeof toppings)[number];
export type Dish = 'Cone' | 'Cup';
export interface Sundae {
  dish: Dish;
  scoops: readonly Flavor[];
  extras: readonly Topping[];
}
export interface Order extends Sundae {
  name: string;
}
export const orders: readonly Order[] = [
  {
    name: 'Berry Bliss',
    dish: 'Cone',
    scoops: ['Strawberry', 'Vanilla'],
    extras: ['Sprinkles', 'Cherry'],
  },
  { name: 'Minty Moon', dish: 'Cup', scoops: ['Cocoa', 'Mint'], extras: ['Fudge', 'Wafer'] },
  { name: 'Sunny Scoop', dish: 'Cone', scoops: ['Mango'], extras: ['Cream', 'Cherry'] },
  {
    name: 'Purple Picnic',
    dish: 'Cup',
    scoops: ['Berry', 'Vanilla', 'Berry'],
    extras: ['Hearts', 'Cream'],
  },
  {
    name: 'Choco Tower',
    dish: 'Cone',
    scoops: ['Cocoa', 'Mint', 'Cocoa'],
    extras: ['Fudge', 'Sprinkles'],
  },
  {
    name: 'Fruit Party',
    dish: 'Cup',
    scoops: ['Mango', 'Berry', 'Strawberry'],
    extras: ['Wafer', 'Cherry'],
  },
];
export function empty(): Sundae {
  return { dish: 'Cone', scoops: [], extras: [] };
}
export function addScoop(s: Sundae, flavor: Flavor, order?: Order): Sundae {
  if (
    s.extras.length ||
    s.scoops.length >= 3 ||
    (order && (s.dish !== order.dish || order.scoops[s.scoops.length] !== flavor))
  )
    return s;
  return { ...s, scoops: [...s.scoops, flavor] };
}
export function decorate(s: Sundae, extra: Topping, order?: Order): Sundae {
  if (
    !s.scoops.length ||
    s.extras.includes(extra) ||
    (order && (!order.extras.includes(extra) || s.scoops.length !== order.scoops.length))
  )
    return s;
  return { ...s, extras: [...s.extras, extra] };
}
export function undo(s: Sundae): Sundae {
  return s.extras.length
    ? { ...s, extras: s.extras.slice(0, -1) }
    : { ...s, scoops: s.scoops.slice(0, -1) };
}
export function ready(s: Sundae, order?: Order) {
  if (!order) return s.scoops.length > 0;
  return (
    s.dish === order.dish &&
    s.scoops.length === order.scoops.length &&
    s.scoops.every((f, i) => order.scoops[i] === f) &&
    s.extras.length === order.extras.length &&
    order.extras.every((t) => s.extras.includes(t))
  );
}
