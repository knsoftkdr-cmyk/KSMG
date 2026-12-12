import { describe, it, expect } from 'vitest';
import { shirtSvg, trousersSvg, skirtSvg, pairSvg } from '../data/pairArt.js';

describe('2D school set', () => {
  it('draws different sleeves for Half and Full', () => {
    const half = shirtSvg({ sleeve: 'Half', id: 'a' });
    const full = shirtSvg({ sleeve: 'Full', id: 'a' });
    expect(half).not.toBe(full);
    expect(full).toContain('L191 152');   // long sleeve reaches the wrist
    expect(half).not.toContain('L191 152');
  });

  it('uses the collar, sleeve and cuff panel colours', () => {
    const s = shirtSvg({ colour: '#ffffff', panels: { collar: '#7a1f2b', sleeves: '#1f6b4a', cuffs: '#b8a77a' }, id: 'b' });
    for (const c of ['#7a1f2b', '#1f6b4a', '#b8a77a']) expect(s).toContain(c);
    expect(shirtSvg({ colour: '#ffffff', id: 'c' })).not.toContain('#7a1f2b');
  });

  it('shows trousers for boys and a skirt for girls in the shirt and pant colours', () => {
    const s = pairSvg({ shirtColour: '#7fb2e5', pantColour: '#0a1330', sleeve: 'Half', panels: {}, id: 'p' });
    expect(s).toContain('#7fb2e5');
    expect(s).toContain('#0a1330');
    expect(s).toContain('BOYS');
    expect(s).toContain('GIRLS');
    expect(trousersSvg({ id: 't' })).toContain('M56 22');
    expect(skirtSvg({ id: 'k' })).toContain('M54 24');
  });

  it('escapes texture URLs and cleans ids', () => {
    const s = shirtSvg({ tex: '/x.jpg"><script>', id: 'a:b"c' });
    expect(s).not.toContain('<script>');
    expect(s).not.toContain('a:b"c');
  });
});
