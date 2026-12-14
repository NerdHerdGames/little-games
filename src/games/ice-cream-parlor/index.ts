import { button, type Activity } from '../../core/Activity';
import { counter, grid, ingredient, item, primary, tone, tools } from '../../ui/kitchen';
import { dessert, dishIcon, scoop, topping } from './art';
import { addScoop, decorate, empty, flavors, orders, ready, toppings, undo } from './rules';

const fresh = () => ({ dish: empty(), decorating: false, served: false });
export function create(): Activity {
  let free = false,
    guided = fresh(),
    custom = fresh(),
    index = 0,
    feedback = '',
    arrive = false;
  return {
    render(ctx) {
      const { dish, served, decorating } = free ? custom : guided;
      const order = free ? undefined : orders[index];
      const want = order ?? dish;
      const canServe = ready(dish, order);
      const list =
        item(want.dish, dishIcon(want.dish), dish.dish === want.dish) +
        want.scoops.map((f, i) => item(f, scoop(f), dish.scoops[i] === f)).join('') +
        want.extras.map((t) => item(t, topping(t), dish.extras.includes(t))).join('');
      const next = order?.scoops[dish.scoops.length];
      let message = decorating ? 'Tap toppings to decorate.' : 'Choose a flavor to scoop.';
      if (order) {
        if (dish.dish !== order.dish)
          message = 'Choose the ' + order.dish.toLowerCase() + ' on the card.';
        else if (next) message = 'Add a scoop of ' + next.toLowerCase() + '.';
        else if (!canServe) message = 'Add the toppings on the card.';
        else message = 'It matches! Serve your ice cream.';
      } else if (canServe)
        message = decorating
          ? 'Decorate or serve your treat.'
          : 'Add another scoop or choose toppings.';
      const useArrival = arrive && !ctx.reducedMotion;
      arrive = false;
      const picker = decorating
        ? grid(
            toppings.map((t) =>
              ingredient('top-' + t.toLowerCase(), t, topping(t), dish.extras.includes(t)),
            ),
          )
        : grid(flavors.map((f) => ingredient('scoop-' + f.toLowerCase(), f, scoop(f))));
      return counter({
        free,
        title: order?.name ?? 'My sundae',
        message: served ? 'A sweet treat, ready to eat!' : feedback || message,
        preview: dessert(want),
        list,
        display: dessert(dish, served, useArrival),
        tools: served
          ? `<h2>Served!</h2><p>${order?.name ?? 'Your creation'} looks delicious.</p>`
          : tools(
              button('cone', 'Cone', dish.dish === 'Cone'),
              button('cup', 'Cup', dish.dish === 'Cup'),
            ) +
            tools(
              button('scoops', 'Scoops', !decorating),
              button('extras', 'Toppings', decorating),
            ) +
            picker,
        footer: served
          ? primary('next', free ? 'Make another' : 'Next order ›')
          : button('undo', 'Undo') + primary('serve', 'Serve', canServe),
      });
    },
    act(id, ctx) {
      feedback = '';
      arrive = false;
      if (id === 'free' || id === 'orders') {
        free = id === 'free';
        return;
      }
      const current = free ? custom : guided;
      const order = free ? undefined : orders[index];
      const dish = current.dish;
      if (current.served) {
        if (id === 'next') {
          if (free) custom = fresh();
          else {
            guided = fresh();
            index = (index + 1) % orders.length;
          }
        }
        return;
      }
      if (id === 'serve' && ready(dish, order)) {
        current.served = true;
        tone(ctx, 0, true);
      } else if (id === 'cone' || id === 'cup') {
        const wanted = id === 'cup' ? 'Cup' : 'Cone';
        if (order && wanted !== order.dish) {
          feedback = 'This order needs a ' + order.dish.toLowerCase() + '.';
          return;
        }
        current.dish = { ...dish, dish: wanted };
      } else if (id === 'undo') {
        current.dish = undo(dish);
        if (!dish.extras.length || !current.dish.scoops.length) current.decorating = false;
      } else if (id === 'scoops' || id === 'extras') {
        if (
          id === 'extras' &&
          (!dish.scoops.length || (order && order.scoops.length > dish.scoops.length))
        ) {
          feedback = 'Add your scoops first.';
          return;
        }
        if (
          id === 'scoops' &&
          (dish.extras.length || dish.scoops.length >= (order?.scoops.length ?? 3))
        ) {
          feedback = 'Undo the last layer to change the scoops.';
          return;
        }
        current.decorating = id === 'extras';
      } else if (id.startsWith('scoop-')) {
        const flavor = flavors.find((f) => 'scoop-' + f.toLowerCase() === id);
        if (!flavor) return;
        current.dish = addScoop(dish, flavor, order);
        if (current.dish === dish) {
          if (order?.dish !== dish.dish && order) feedback = 'Tap ' + order.dish + ' first.';
          else feedback = 'Try the next flavor on the card.';
          return;
        }
        arrive = true;
        current.decorating = current.dish.scoops.length === (order?.scoops.length ?? 3);
        tone(ctx, 375 + dish.scoops.length * 96);
      } else if (id.startsWith('top-')) {
        const extra = toppings.find((t) => 'top-' + t.toLowerCase() === id);
        if (!extra) return;
        if (dish.extras.includes(extra)) {
          current.dish = { ...dish, extras: dish.extras.filter((t) => t !== extra) };
          return;
        }
        current.dish = decorate(dish, extra, order);
        if (current.dish === dish) {
          feedback = 'Try a topping on the card.';
          return;
        }
        tone(ctx, 645 + dish.extras.length * 30);
      }
    },
  };
}
