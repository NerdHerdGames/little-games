import { button, type Activity } from '../../core/Activity';
import { ink, repeat, choices, scene, shape, word, sky, face, sound } from '../../ui/creative';
const sites = [
  {
    id: 1,
    name: 'Rock arch',
    image: '<path d="M-39 25Q-29-57 13-30Q38-19 40 25H16Q5-36-16 25Z"/>',
  },
  {
    id: 13,
    name: 'Crater',
    image: '<ellipse rx="38" ry="20"/><ellipse cy="-6" rx="25" ry="10" fill="#864339"/>',
  },
  { id: 30, name: 'Peaks', image: '<path d="M-42 24L-16-33L3-10L19-28L43 24Z"/>' },
];
const rocks = [6, 11, 24];
export function create(): Activity {
  let pos = 16,
    album = false,
    msg = 'Drive to the rocks and landmarks.';
  const photos = new Set<number>(),
    samples = new Set<number>();
  function move(id: number) {
    const dx = (id % 8) - (pos % 8),
      dy = Math.floor(id / 8) - Math.floor(pos / 8);
    if (dx || dy) pos += Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : 8 * Math.sign(dy);
    msg =
      sites.find((site) => site.id === pos)?.name ??
      (rocks.includes(pos) ? 'Tap Collect to pick up a rock.' : 'Keep exploring!');
  }
  return {
    render() {
      const art =
        sky('#d2806e', '#ffca7b') +
        repeat(32, (i) => {
          const x = (i % 8) * 90 + 45,
            y = Math.floor(i / 8) * 96 + 48;
          const landmark = sites.find((s) => s.id === i);
          return (
            `<g transform="translate(${x} ${y})" stroke="#7b352f" stroke-width="4" fill="#ab5449"><rect x="-44" y="-47" width="88" height="94" rx="12" stroke="#ffe9ba66" stroke-width="2" fill="#fff1d823"/>${landmark?.image ?? ''}${rocks.includes(i) && !samples.has(i) ? '<path fill="#dddee1" d="M-23 19L-17-8L4-22L22-10L27 11L15 20Z"/>' : ''}</g>` +
            (photos.has(i) ? word(x + 20, y - 14, '✓', 33) : '')
          );
        }) +
        `<g transform="translate(${(pos % 8) * 90 + 45} ${Math.floor(pos / 8) * 96 + 48})"><rect x="-31" y="-15" width="62" height="33" rx="8" fill="#cdeafa" stroke="${ink}" stroke-width="4"/><path d="M13-14V-30H26" stroke="${ink}" stroke-width="6"/>${shape(26, -30, 8, '#66e0f2')}${repeat(3, (i) => shape(-23 + 23 * i, 20, 10, ink, 'white'))}${face(-5, 0, 0.59)}</g>`;
      const gallery =
        sky('#fcda99', '#cc6e59') +
        sites
          .map(
            ({ id, name, image }, i) =>
              `<g transform="translate(${128 + i * 232} 170)"><rect x="-103" y="-115" width="206" height="254" fill="white" stroke="${ink}" stroke-width="4"/><rect x="-91" y="-104" width="182" height="176" fill="#ffb980"/>${photos.has(id) ? `<g transform="scale(2)" stroke="#7b352f" stroke-width="3" fill="#ab5449">${image}</g>` : word(0, 0, '?', 72)}${word(0, 112, name)}</g>`,
          )
          .join('');
      return scene(
        album ? gallery : art,
        album
          ? 'Rover photo album'
          : photos.size + samples.size === 6
            ? 'You explored all three landmarks and collected the rocks!'
            : msg,
        button('album', album ? 'Drive' : 'Album ' + photos.size + '/3') +
          (album
            ? ''
            : button('snap', '📷 Photo') +
              button('collect', 'Collect ' + samples.size + '/3') +
              choices('move', ['←', '↑', '↓', '→'], -1)),
        !album,
      );
    },
    point(x, y, p, ctx) {
      if (p !== 'start' || album) return;
      move(Math.min(7, Math.floor(x * 8)) + 8 * Math.min(3, Math.floor(y * 4)));
      ctx.refresh();
    },
    act(a, ctx) {
      if (a === 'album') album = !album;
      if (a.startsWith('move')) {
        const d = [-1, -8, 8, 1][Number(a.slice(4))]!;
        if (pos + d >= 0 && pos + d < 32 && Math.abs(((pos + d) % 8) - (pos % 8)) <= 1)
          move(pos + d);
      }
      if (a === 'snap') {
        if (sites.some((s) => s.id === pos)) {
          photos.add(pos);
          msg = 'Photo saved in your album.';
          sound(ctx, 69);
        } else msg = 'Park on the arch, crater or peaks.';
      }
      if (a === 'collect') {
        if (rocks.includes(pos) && !samples.has(pos)) {
          samples.add(pos);
          msg = 'Rock collected!';
          sound(ctx, 64);
        } else msg = 'Drive onto a gray rock.';
      }
    },
  };
}
