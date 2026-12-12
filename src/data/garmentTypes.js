// Garment types used to organise the Products page. A product matches when its name or category contains a keyword.
export const GARMENT_TYPES = [
  { key: 'shirts', label: 'Shirts & tops', words: ['shirt', 'blouse', 'polo', 't-shirt', 'tee', 'tunic', 'top'] },
  { key: 'bottoms', label: 'Trousers & skirts', words: ['trouser', 'pant', 'skirt', 'pinafore', 'short'] },
  { key: 'outer', label: 'Blazers & jackets', words: ['blazer', 'jacket', 'waistcoat', 'sweater', 'suit', 'cardigan'] },
  { key: 'coats', label: 'Coats, scrubs & gowns', words: ['coat', 'scrub', 'gown', 'robe'] },
  { key: 'aprons', label: 'Aprons & chef wear', words: ['apron', 'chef', 'cap', 'hat'] },
  { key: 'work', label: 'Workwear & coveralls', words: ['coverall', 'boiler', 'hi-vis', 'high-vis', 'overall', 'workwear'] },
  { key: 'sports', label: 'Sportswear', words: ['jersey', 'track', 'sport', 'gym', 'yoga'] },
  { key: 'acc', label: 'Ties & accessories', words: ['tie', 'belt', 'sock', 'scarf', 'bag', 'badge'] },
];
export const typeOf = p => {
  const t = `${p.name || ''} ${p.category || ''}`.toLowerCase();
  return GARMENT_TYPES.filter(g => g.words.some(w => t.includes(w))).map(g => g.key);
};
export const matchesType = (p, key) => !key || typeOf(p).includes(key);
