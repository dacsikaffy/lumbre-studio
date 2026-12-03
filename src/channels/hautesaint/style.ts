/**
 * HauteSaint palette: mid-century editorial noir (locked art direction, docs/hautesaint/STYLE_GUIDE.md).
 * Strict color world: no gradients, no neon, brass only on tiny status details.
 * Locked hex values (the user's spec, Dec 2026): cream #F2EDE4, obsidian #14110F, brass #B5945B, oxblood #6E1E26.
 */
export const HS = {
  // primary canvas & light
  cream: '#F2EDE4',
  ivory: '#EAE3D5',
  // ink, shadows & outerwear
  obsidian: '#14110F',
  espresso: '#261E19',
  // tailoring & mid-tones
  camel: '#B89768',
  cognac: '#8A5532',
  // restrained accents
  oxblood: '#6E1E26',
  brass: '#B5945B',
  // working tones inside those families (lit side of dark cloth, skin, shirt)
  blackLit: '#1D1A17',
  espressoLit: '#3A2C23',
  shirt: '#F7F3EB',
  skin: '#D2A47B',
  // architecture: cream walls and stone in shade (sunlit areas use cream / ivory)
  wall: '#DDD3C3',
  wallDeep: '#CBBFAA',
  stone: '#E3D9C9',
  stoneDeep: '#D2C5B0',
  // dark rooms: lit edges inside the obsidian / espresso families
  roomLit: '#33281F',
} as const;

export const SERIF = '"Playfair Display", "Bodoni Moda", Didot, Georgia, serif';
