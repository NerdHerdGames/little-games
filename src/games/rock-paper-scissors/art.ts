import type { Move } from './rules';

function face(x: number, y: number) {
  return `<g transform="translate(${x} ${y})">
    <g fill="#ff9794" stroke="none"><ellipse cx="-35" cy="11" rx="10" ry="6"/><ellipse cx="35" cy="11" rx="10" ry="6"/></g>
    <g fill="#102d4b" stroke="none"><ellipse cx="-26" rx="6" ry="8"/><ellipse cx="26" rx="6" ry="8"/></g>
    <path fill="none" stroke-width="5" d="M-10 8 Q0 23 10 8"/>
  </g>`;
}

const drawings: Record<Move, string> = {
  Rock: `<path fill="#829abf" d="M22 127 52 62 Q56 54 67 50 L121 27 Q131 23 142 28 L190 57 Q197 61 200 71 L220 137 Q224 151 211 157 L167 177 H66 L27 156 Q14 149 22 127Z"/>
    <g stroke="none">
      <path fill="#d6e5f8" d="M25 129 55 63 130 28 173 74 99 66 58 120Z"/>
      <path fill="#b6ceec" d="M32 148 62 103 99 65 173 74 194 138 165 163 75 165Z"/>
      <path fill="#6178a5" d="M171 76 194 62 218 148 167 174 192 137Z"/>
      <path fill="#536a97" d="M31 146 73 157 168 157 193 137 167 174 67 174Z"/>
    </g>
    <path d="M64 73 73 63 99 52" fill="none" stroke="#fff" stroke-width="8"/>
    ${face(124, 110)}`,
  Paper: `<g transform="rotate(-8 120 100)">
    <path fill="#fdfdff" d="M60 24 Q61 13 74 13 H155 L193 52 V157 Q193 181 170 181 H45 Q59 167 60 144Z"/>
    <path fill="#bed9ff" d="M155 13 V40 Q155 52 167 52 H193Z"/>
    <path stroke="#81b9ed" stroke-width="5" d="M83 48H133 M82 65H164 M82 141H163"/>
    <path fill="#d3e9ff" d="M38 155 H158 Q158 175 173 181 H58 Q38 181 38 155Z"/>
    ${face(125, 99)}</g>`,
  Scissors: `<path fill="#c4d9f3" d="M106 109 54 35 Q46 18 62 16 Q84 12 111 55 L136 94Z"/>
    <path fill="#e1efff" d="M105 96 143 36 Q161 9 179 17 Q193 23 178 42 L131 110Z"/>
    <path d="M154 41 165 29 M78 36 92 53" fill="none" stroke="#fff" stroke-width="7"/>
    <path fill="#ff7565" fill-rule="evenodd" d="M120 102 Q106 157 85 172 C39 201 6 139 43 117 Q70 101 120 102Z M84 136 C75 119 45 134 55 151 C65 168 94 151 84 136Z"/>
    <path fill="#ffad47" fill-rule="evenodd" d="M120 102 Q134 157 155 172 C201 201 234 139 197 117 Q170 101 120 102Z M156 136 C165 119 195 134 185 151 C175 168 146 151 156 136Z"/>
    <circle cx="120" cy="99" r="31" fill="#ffe376"/>
    <g transform="translate(120 96) scale(.56)">${face(0, 0)}</g>`,
};

export function picture(move: Move) {
  return `<svg class="rps-art" viewBox="0 0 240 200" aria-hidden="true" stroke="#102d4b" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">
    <ellipse cx="120" cy="181" rx="82" ry="10" fill="#102d4b" opacity=".13" stroke="none"/>
    ${drawings[move]}
    <path fill="#ffdf54" stroke-width="3.5" d="M32 51Q32 65 19 67Q32 68 32 82Q35 68 46 67Q34 64 32 51Z M208 14Q209 27 197 29Q209 31 208 43Q210 31 221 29Q210 26 208 14Z"/>
  </svg>`;
}
