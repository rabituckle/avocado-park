// Shared 2D Chibi Avocado SVG renderer for Wardrobe & Gachapon cards

export const WARDROBE_ACCESSORIES_SVG = {
  default: `
    <g>
      <path d="M0 -39 Q5 -48 12 -43 Q6 -36 0 -39 Z" fill="#8BC183" stroke="#5C7E61" stroke-width="0.9"/>
      <path d="M0 -39 Q-5 -47 -10 -42 Q-5 -37 0 -39 Z" fill="#A6D49A" stroke="#5C7E61" stroke-width="0.9"/>
      <line x1="0" y1="-39" x2="0" y2="-34" stroke="#5C7E61" stroke-width="1.4" stroke-linecap="round"/>
    </g>`,
  bunny_ears: `
    <g>
      <ellipse cx="-8" cy="-46" rx="5.2" ry="13.5" transform="rotate(-14 -8 -46)" fill="#FFFDF8" stroke="#D5C8BC" stroke-width="1.2"/>
      <ellipse cx="-8" cy="-46" rx="2.6" ry="9" transform="rotate(-14 -8 -46)" fill="#F3C1B8"/>
      <ellipse cx="8" cy="-46" rx="5.2" ry="13.5" transform="rotate(14 8 -46)" fill="#FFFDF8" stroke="#D5C8BC" stroke-width="1.2"/>
      <ellipse cx="8" cy="-46" rx="2.6" ry="9" transform="rotate(14 8 -46)" fill="#F3C1B8"/>
      <path d="M-11 -33 Q0 -38 11 -33" fill="none" stroke="#E8A598" stroke-width="2.5" stroke-linecap="round"/>
    </g>`,
  avocado_backpack: `
    <g>
      <path d="M12 -22 C18 -22 23 -15 23 -7 C23 0 18 4 12 4 C7 4 4 0 4 -7 C4 -15 7 -22 12 -22 Z" fill="#638767" stroke="#4A6B4D" stroke-width="1"/>
      <path d="M12 -19 C16.5 -19 20 -13.5 20 -7 C20 -1.5 16.5 1.5 12 1.5 C8.5 1.5 6.5 -1.5 6.5 -7 C6.5 -13.5 8.5 -19 12 -19 Z" fill="#EEF3C9"/>
      <circle cx="13" cy="-5.5" r="4.2" fill="#9C6B4E"/>
      <circle cx="11.8" cy="-7" r="1.2" fill="#C49A7C" opacity="0.75"/>
      <path d="M-11 -16 Q-5 -12 -11 -4" fill="none" stroke="#7A5638" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M11 -16 Q6 -12 11 -4" fill="none" stroke="#7A5638" stroke-width="1.6" stroke-linecap="round"/>
    </g>`,
  sunglasses: `
    <g>
      <line x1="-13" y1="-21" x2="13" y2="-21" stroke="#3D342E" stroke-width="1.8"/>
      <rect x="-12" y="-24" width="10.5" height="7" rx="3" fill="#423A36" stroke="#F2C97D" stroke-width="1.1"/>
      <rect x="1.5" y="-24" width="10.5" height="7" rx="3" fill="#423A36" stroke="#F2C97D" stroke-width="1.1"/>
      <line x1="-9.5" y1="-22.3" x2="-6.5" y2="-19.3" stroke="#FFF" stroke-width="1.2" stroke-linecap="round" opacity="0.65"/>
      <line x1="4" y1="-22.3" x2="7" y2="-19.3" stroke="#FFF" stroke-width="1.2" stroke-linecap="round" opacity="0.65"/>
    </g>`,
  duck_hat: `
    <g>
      <ellipse cx="0" cy="-39" rx="9" ry="6.2" fill="#FFE07A" stroke="#D9AC3E" stroke-width="1"/>
      <circle cx="0" cy="-46" r="5.5" fill="#FFE07A" stroke="#D9AC3E" stroke-width="1"/>
      <path d="M4.5 -46 L9 -44.8 L4.8 -43 Z" fill="#F0944D"/>
      <circle cx="2" cy="-47" r="1" fill="#4A4238"/>
      <path d="M-4 -39 Q-1 -36 3 -39" fill="none" stroke="#E5B94B" stroke-width="1.2" stroke-linecap="round"/>
    </g>`,
  cozy_scarf: `
    <g>
      <path d="M-15 -14 Q0 -7 15 -14 L14 -8 Q0 -1 -14 -8 Z" fill="#E8A598" stroke="#C87D70" stroke-width="0.9"/>
      <path d="M5 -9 L10 3 L4 4.5 L0 -7 Z" fill="#F0B7AC" stroke="#C87D70" stroke-width="0.9"/>
      <line x1="-8" y1="-11" x2="-8" y2="-6" stroke="#FAF8F5" stroke-width="1.4" opacity="0.8"/>
      <line x1="0" y1="-9" x2="0" y2="-4" stroke="#FAF8F5" stroke-width="1.4" opacity="0.8"/>
    </g>`,
  cute_sign: `
    <g transform="translate(20, -18) rotate(8)">
      <line x1="0" y1="0" x2="0" y2="20" stroke="#9C6B4E" stroke-width="2.4" stroke-linecap="round"/>
      <rect x="-24" y="-23" width="48" height="24" rx="6" fill="#FFFDF6" stroke="#C6A989" stroke-width="1.4"/>
      <text x="0" y="-12.5" text-anchor="middle" font-family="Quicksand, sans-serif" font-size="6.1" font-weight="700" fill="#4A4238">Hôm nay tui</text>
      <text x="0" y="-4.5" text-anchor="middle" font-family="Quicksand, sans-serif" font-size="6.5" font-weight="700" fill="#C97367">rất xinh ♥</text>
    </g>`,
  flower_crown: `
    <g>
      <path d="M-13 -32 Q0 -38 13 -32" fill="none" stroke="#7A9D7E" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="-9" cy="-34" r="4" fill="#F7C7BE"/>
      <circle cx="-9" cy="-34" r="1.5" fill="#F2C97D"/>
      <circle cx="0" cy="-36.5" r="4.4" fill="#FFFDF8"/>
      <circle cx="0" cy="-36.5" r="1.6" fill="#F2C97D"/>
      <circle cx="9" cy="-34" r="4" fill="#E6D2F0"/>
      <circle cx="9" cy="-34" r="1.5" fill="#F2C97D"/>
    </g>`,
  beret_hat: `
    <g>
      <ellipse cx="0" cy="-35.5" rx="15" ry="6.8" transform="rotate(-6 0 -35.5)" fill="#F3E5D0" stroke="#C7B299" stroke-width="1.1"/>
      <circle cx="-2" cy="-42.5" r="2.2" fill="#9C6B4E"/>
    </g>`,
};

export function renderAvocadoBodyInner(equippedId = 'default') {
  const behindAcc = equippedId === 'avocado_backpack' ? WARDROBE_ACCESSORIES_SVG.avocado_backpack : '';
  const frontAcc = equippedId && equippedId !== 'avocado_backpack' ? (WARDROBE_ACCESSORIES_SVG[equippedId] || '') : '';
  const showSprout = ['avocado_backpack', 'sunglasses', 'cozy_scarf', 'cute_sign'].includes(equippedId);
  const defaultSprout = showSprout ? WARDROBE_ACCESSORIES_SVG.default : '';

  return `
    ${behindAcc}
    <path d="M-7 1 L-8 8" stroke="#5A7E5E" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M7 1 L8 8" stroke="#5A7E5E" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M-15 -12 Q-22 -9 -20 -2" fill="none" stroke="#6F9472" stroke-width="4" stroke-linecap="round"/>
    <path d="M15 -12 Q22 -9 20 -2" fill="none" stroke="#6F9472" stroke-width="4" stroke-linecap="round"/>
    <path d="M0 -36 C10 -36 18.5 -22 18.5 -8.5 C18.5 1.5 11.5 6 0 6 C-11.5 6 -18.5 1.5 -18.5 -8.5 C-18.5 -22 -10 -36 0 -36 Z"
          fill="#6E9572" stroke="#4D6E51" stroke-width="1.3"/>
    <path d="M0 -32 C7.8 -32 14.5 -19.8 14.5 -8.2 C14.5 -0.2 8.8 2.8 0 2.8 C-8.8 2.8 -14.5 -0.2 -14.5 -8.2 C-14.5 -19.8 -7.8 -32 0 -32 Z"
          fill="#EEF4C9"/>
    <circle cx="0" cy="-7" r="7.5" fill="#9C6B4E" stroke="#7A5038" stroke-width="0.9"/>
    <ellipse cx="-2.4" cy="-9.2" rx="2.4" ry="1.6" transform="rotate(-24 -2.4 -9.2)" fill="#C99F80" opacity="0.78"/>
    <circle cx="-5.5" cy="-21" r="1.9" fill="#4A4238"/>
    <circle cx="5.5" cy="-21" r="1.9" fill="#4A4238"/>
    <circle cx="-6" cy="-21.7" r="0.7" fill="#FFF"/>
    <circle cx="5" cy="-21.7" r="0.7" fill="#FFF"/>
    <ellipse cx="-9.2" cy="-18.3" rx="2.8" ry="1.6" fill="#E8A598" opacity="0.82"/>
    <ellipse cx="9.2" cy="-18.3" rx="2.8" ry="1.6" fill="#E8A598" opacity="0.82"/>
    <path d="M-2.6 -17.8 Q0 -15.6 2.6 -17.8" fill="none" stroke="#4A4238" stroke-width="1.4" stroke-linecap="round"/>
    ${defaultSprout}
    ${frontAcc}
  `;
}

export function renderAvocadoCharacterSVG(equippedId = 'default', size = 120) {
  return `
    <svg width="${size}" height="${size}" viewBox="-34 -64 86 80" role="img" aria-label="Nhân vật Bơ Avocado">
      <ellipse cx="0" cy="9.5" rx="14" ry="3.5" fill="rgba(74,66,56,0.14)"/>
      <g>${renderAvocadoBodyInner(equippedId)}</g>
    </svg>
  `;
}

