import { button, type Activity, type ActivityContext } from '../../core/Activity';
import { counter, grid, ingredient, item, primary, tone, tools } from '../../ui/kitchen';
import { pizza, thumbnail, tool } from './art';
import {
  add,
  advance,
  canBake,
  capacity,
  count,
  createPizza,
  recipes,
  sample,
  stage,
  toppings,
  type Pizza,
  type Recipe,
  type Spot,
} from './rules';

function fresh(order?: Recipe) {
  return {
    pizza: createPizza(order?.slices),
    history: [] as Pizza[],
    selected: toppings.find((t) => order?.amounts[t]) ?? toppings[0],
  };
}

function recipeList(p: Pizza, order?: Recipe) {
  const ingredients = toppings
    .map((t) => {
      const current = count(p.pieces, t);
      const target = order ? order.amounts[t] : current;
      if (!target) return '';
      return item(
        (order ? `${current}/${target}` : `${current} ×`) + ' ' + t,
        thumbnail(t),
        current === target,
      );
    })
    .join('');
  return (
    item('Dough', '', p.rolled === 3) +
    item('Sauce', '', p.sauce === 3) +
    item('Cheese', '', p.cheese) +
    ingredients +
    item(p.slices + ' slices', '', p.cuts === p.slices / 2)
  );
}

const labels = {
  roll: 'Roll dough',
  sauce: 'Spread sauce',
  cheese: 'Add cheese',
  cut: 'Cut',
  serve: 'Serve',
  served: 'Next order ›',
};
const hints = {
  roll: 'Roll out the dough.',
  sauce: 'Spread tomato sauce.',
  cheese: 'Sprinkle on the cheese.',
  cut: 'Freshly baked! Cut along the dotted lines.',
  serve: 'Your pizza is ready to serve.',
  served: 'A delicious pizza, all yours!',
};

function progress(count: number, total: number) {
  return `<div class="k-steplist" aria-label="${count} of ${total} complete">${Array.from({ length: total }, (_, i) => `<span class="${i < count ? 'k-done' : ''}"></span>`).join('')}</div>`;
}
export function create(): Activity {
  let index = 0,
    free = false,
    orderState = fresh(recipes[0]),
    custom = fresh(),
    feedback = '';
  let stroke:
    | { action: ReturnType<typeof stage>; x: number; y: number; moved: boolean }
    | undefined;
  const getState = () => (free ? custom : orderState);
  const getRecipe = () => (free ? undefined : recipes[index]);

  function apply(id: string, ctx: ActivityContext, spot?: Spot) {
    const run = getState(),
      p = run.pizza,
      recipe = getRecipe();
    feedback = '';
    if (id === 'undo') {
      run.pizza = run.history.pop() ?? p;
      return;
    }
    if (id === 'next' && p.served) {
      if (free) custom = fresh();
      else {
        index = (index + 1) % recipes.length;
        orderState = fresh(recipes[index]);
      }
      return;
    }
    const picked = toppings.find((t) => 'topping-' + t.toLowerCase() === id);
    if (picked && stage(p) === 'toppings') {
      run.selected = picked;
      if (recipe && !recipe.amounts[picked]) feedback = 'Look for a topping on the card.';
      return;
    }

    const next = id === 'add' ? add(p, run.selected, recipe, spot) : advance(p, id, recipe);
    if (next === p) {
      if (id === 'add') {
        if (p.pieces.length >= capacity) feedback = 'All full! Bake your pizza or undo a topping.';
        else if (recipe && count(p.pieces, run.selected) >= (recipe.amounts[run.selected] ?? 0))
          feedback = 'Check the card for the next topping.';
        else feedback = 'Find an open spot or tap Add one.';
      }
      return;
    }
    run.history.push(p);
    // Keep free play bounded even if a child cycles through slice counts many times.
    if (run.history.length > 60) run.history.shift();
    run.pizza = next;
    tone(ctx, id === 'bake' ? 660 : 320 + (run.history.length % 6) * 45, next.served);
  }

  return {
    render() {
      const { pizza: p, selected, history } = getState();
      const recipe = getRecipe();
      const action = stage(p);
      const complete = canBake(p, recipe);
      const undo = history.length
        ? button('undo', 'Undo')
        : '<button type="button" disabled>Undo</button>';
      let instruction = '',
        control = '',
        footer = '';
      if (action === 'toppings') {
        instruction =
          complete && !free
            ? 'Just right! Bake your pizza.'
            : 'Choose a topping, then tap the pizza or Add one.';
        control =
          grid(
            toppings.map((t) =>
              ingredient('topping-' + t.toLowerCase(), t, thumbnail(t), t === selected),
            ),
          ) +
          tools(button('add', '＋ Add one'), free ? button('slices', p.slices + ' slices') : '');
        footer = undo + primary('bake', 'Bake', complete);
      } else {
        instruction = hints[action];
        const done = action === 'cut' ? p.cuts : action === 'roll' ? p.rolled : p.sauce;
        const total = action === 'cut' ? p.slices / 2 : 3;
        const repeat = action === 'roll' || action === 'sauce' || action === 'cut';
        const label = action === 'served' && free ? 'Make another' : labels[action];
        control =
          action === 'serve' || action === 'served'
            ? `<h2>${action === 'served' ? 'Served!' : 'Pizza time!'}</h2><p>${p.slices} slices of ${recipe?.name ?? 'your own creation'}.</p>`
            : tool(action) +
              (repeat ? progress(done, total) : '') +
              `<p>${action === 'roll' || action === 'sauce' ? 'Swipe or tap the dough.' : action === 'cut' ? 'Tap to make a cut.' : 'Tap the pizza to add cheese.'}</p>`;
        footer = action === 'served' ? primary('next', label) : undo + primary(action, label);
      }
      return counter({
        free,
        title: recipe?.name ?? 'My pizza',
        message: feedback || instruction,
        preview: pizza(
          recipe
            ? sample(recipe)
            : { ...p, rolled: 3, sauce: 3, cheese: true, baked: true, cuts: 0, served: false },
          true,
        ),
        list: recipeList(p, recipe),
        display: pizza(p),
        tools: control,
        footer,
      });
    },
    act(id, ctx) {
      stroke = undefined;
      if (id === 'orders' || id === 'free') {
        free = id === 'free';
        feedback = '';
        return;
      }
      apply(id, ctx);
    },
    point(x, y, phase, ctx) {
      const action = stage(getState().pizza);
      if (phase === 'cancel') {
        stroke = undefined;
        return;
      }
      const spot = { x: x * 480 - 240, y: y * 480 - 234 };
      const inside = Math.hypot(spot.x, spot.y) <= 194;
      if (phase === 'start') {
        stroke = inside ? { action, x, y, moved: false } : undefined;
        return;
      }
      if (!stroke) return;
      if (phase === 'end') {
        // A tap commits on release. A swipe has already advanced the dough.
        const tapped = !stroke.moved && stroke.action === action;
        stroke = undefined;
        if (!tapped || !inside || action === 'served' || action === 'serve') return;
        apply(action === 'toppings' ? 'add' : action, ctx, spot);
      } else {
        if (!inside || stroke.action !== action || (action !== 'roll' && action !== 'sauce'))
          return;
        if (Math.hypot(stroke.x - x, stroke.y - y) < 0.12) return;
        stroke.moved = true;
        stroke.x = x;
        stroke.y = y;
        apply(action, ctx);
      }
      ctx.refresh();
    },
  };
}
