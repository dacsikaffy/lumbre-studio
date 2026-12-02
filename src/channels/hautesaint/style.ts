/**
 * HauteSaint palette: mid-century editorial noir (locked art direction, docs/hautesaint/STYLE_GUIDE.md).
 * Strict color world: no gradients, no neon, brass only on tiny status details.
 */
export const HS = {
  // primary canvas & light
  cream: '#F2EDE4',
  ivory: '#EAE3D5',
  // ink, shadows & outerwear
  obsidian: '#0E0E0D',
  espresso: '#261E19',
  // tailoring & mid-tones
  camel: '#B89768',
  cognac: '#8A5532',
  // restrained accents
  oxblood: '#6B1D1D',
  brass: '#C5A059',
  // working tones inside those families (lit side of dark cloth, skin, shirt)
  blackLit: '#1D1A17',
  espressoLit: '#3A2C23',
  shirt: '#F7F3EB',
  skin: '#D2A47B',
} as const;

export const SERIF = '"Playfair Display", "Bodoni Moda", Didot, Georgia, serif';
