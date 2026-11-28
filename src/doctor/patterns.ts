// The colours a class may not name by itself: a token of the design has both themes, these have one. Data only, no
// import: the doctor reads them in an application's classes, and scripts/check-source.mjs in the package's own, as they
// are written here.

/** A colour written out in a class: `[#1f1f1f]`. */
export const HEX_IN_CLASS = /\[#[0-9a-fA-F]{3,8}\]/

/** A step of Tailwind's palettes, in any utility that takes a colour, under any variant. */
export const PALETTE_STEP =
  /(?<![\w-])(?:[a-z-]+:)*(?:text|bg|border|fill|stroke|ring|divide|from|to|via|outline|decoration|placeholder|shadow|caret)-(?:neutral|zinc|gray|slate|stone|red|rose|emerald|green|amber|yellow|orange|sky|blue|indigo|violet|purple|pink|fuchsia|teal|cyan|lime)-\d+(?:\/\d+)?/

/** White or black as a colour of its own. */
export const WHITE_OR_BLACK = /(?<![\w-])(?:[a-z-]+:)*(?:bg|text|border|fill)-(?:white|black)(?:\/\d+)?(?![\w-])/
