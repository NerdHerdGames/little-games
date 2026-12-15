export const MOVES = ['Rock', 'Paper', 'Scissors'] as const;
export type Move = (typeof MOVES)[number];
export const CHANT = [...MOVES, 'Shoot!'] as const;
// Each word of the local recording starts on a separate 720 ms beat.
export const BEAT = 0.72;

const beats: Record<Move, Move> = { Rock: 'Scissors', Paper: 'Rock', Scissors: 'Paper' };
const reason: Record<Move, string> = {
  Rock: 'Rock beats scissors.',
  Paper: 'Paper covers rock.',
  Scissors: 'Scissors cut paper.',
};

export function result(player: Move, computer: Move) {
  if (player === computer)
    return { title: "It's a tie!", detail: 'You both picked ' + player.toLowerCase() + '.' };
  const win = beats[player] === computer;
  return {
    title: win ? 'You win!' : 'Computer wins!',
    detail: reason[win ? player : computer],
  };
}
