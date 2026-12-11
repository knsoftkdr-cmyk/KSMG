import { useId } from 'react';
import { garmentSvg } from '../data/garmentArt.js';
import { pairSvg } from '../data/pairArt.js';

export default function GarmentArt({ garment, colour, stroke, pattern }) {
  const id = useId().replace(/:/g, '');
  const html = garmentSvg(garment, { colour, stroke, pattern, id });
  return <g dangerouslySetInnerHTML={{ __html: html }} />;
}

// School set for "Pair": boys shirt + trousers and girls shirt + skirt.
export function PairArt({ shirtColour, shirtPattern, shirtTex, pantColour, pantTex, skirtColour, skirtTex, sleeve, panels }) {
  const id = useId().replace(/:/g, '');
  const html = pairSvg({ shirtColour, shirtPattern, shirtTex, pantColour, pantTex, skirtColour, skirtTex, sleeve, panels, id });
  return <g dangerouslySetInnerHTML={{ __html: html }} />;
}
