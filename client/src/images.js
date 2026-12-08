// Real product & lifestyle photography served from the Unsplash CDN.
// Every <img> also has an automatic fallback (see installImageFallback) so the
// store never shows a broken image, even if a photo is removed upstream.

const u = (id, w = 900) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

export const PHOTOS = {
  jackets: [
    '1551028719-00167b16eac5', '1591047139829-d91aecb6caea', '1544022613-e87ca75a784a',
    '1548126032-079a0fb0099d', '1520975954732-35dd22299614', '1559551409-dadc959f76b8',
  ],
  hoodies: [
    '1556821840-3a63f95609a7', '1578768079052-aa76e52ff62e', '1620799140408-edc6dcb6d633',
    '1509942774463-acf339cf87d5', '1564557287817-3785e38ec1f5', '1542406775-ade58c52d2e4',
  ],
  't-shirts': [
    '1521572163474-6864f9cf17ab', '1583743814966-8936f5b7be1a', '1503342217505-b0a15ec3261c',
    '1576566588028-4147f3842f27', '1562157873-818bc0726f68', '1618354691373-d851c5c3a990',
  ],
  shirts: [
    '1596755094514-f87e34085b2c', '1602810318383-e386cc2a3ccf', '1598033129183-c4f50c736f10',
    '1607345366928-199ea26cfe3e', '1620012253295-c15cc3e65df4', '1603252109303-2751441dd157',
  ],
  dresses: [
    '1595777457583-95e059d581b8', '1572804013309-59a88b7e92f1', '1539008835657-9e8e9680c956',
    '1515372039744-b8f02a3ae446', '1496747611176-843222e1e57c', '1585487000160-6ebcfceb0d03',
  ],
  jeans: [
    '1542272604-787c3835535d', '1541099649105-f69ad21f3246', '1604176354204-9268737828e4',
    '1582552938357-32b906df40cb', '1473966968600-fa801b869a1a', '1565084888279-aca607ecce0c',
  ],
  shoes: [
    '1542291026-7eec264c27ff', '1549298916-b41d501d3772', '1600185365483-26d7a4cc7519',
    '1595950653106-6c9ebd614d3a', '1525966222134-fcfa99b8ae77', '1606107557195-0e29a4b5b4aa',
  ],
  accessories: [
    '1588359348347-9bc6cbbb689e', '1521369909029-2afed882baee', '1575428652377-a2d80e2277fc',
    '1534215754734-18e55d13e346', '1556306535-0f09a537f0a3', '1514327201488-e00b3a2b31ec',
  ],
};

export const LIFESTYLE = {
  heroWomen: u('1509631179647-0177331693ae', 1400),
  heroMen: u('1617137968427-85924c800a22', 1400),
  women: u('1515886657613-9f3515b0c78f', 1200),
  men: u('1516762689617-e1cffcef479d', 1200),
  store: u('1441986300917-64674bd600d8', 1600),
  rack: u('1490481651871-ab68de25d43d', 1600),
  street1: u('1529139574466-a303027c1d8b', 800),
  street2: u('1483985988355-763728e1935b', 800),
  street3: u('1485968579580-b6d095142e6e', 800),
  street4: u('1487222477894-8943e31ef7b2', 800),
};

const hash = (s) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
};

/** Photo for a category, picked deterministically by any seed (slug, colour, index). */
export function photoFor(category, seed = 0, w = 900) {
  const list = PHOTOS[category] || PHOTOS['t-shirts'];
  const i = typeof seed === 'number' ? seed : hash(String(seed));
  return u(list[i % list.length], w);
}

/** Two gallery photos (front + hover) for a product. */
export function productPhotos(category, index) {
  const list = PHOTOS[category] || PHOTOS['t-shirts'];
  return [u(list[(index * 2) % list.length]), u(list[(index * 2 + 1) % list.length])];
}

// Neutral studio placeholder used only if every online source fails
const PLACEHOLDER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800"><rect width="600" height="800" fill="#efebe5"/><text x="300" y="410" font-family="Arial" font-size="30" letter-spacing="6" fill="#b9b2a7" text-anchor="middle">URBANDRIFT</text></svg>`
  );

/** Swap any broken <img> for a fashion photo from a second CDN, then a placeholder. */
export function installImageFallback() {
  document.addEventListener(
    'error',
    (e) => {
      const el = e.target;
      if (!(el instanceof HTMLImageElement)) return;
      const step = Number(el.dataset.fallback || 0);
      if (step === 0) {
        const text = `${el.alt} ${el.dataset.cat || ''}`.toLowerCase();
        const match = [
          [/jacket|parka|bomber|puffer|windcheater|harrington|trucker/, 'jacket'],
          [/hoodie/, 'hoodie'],
          [/dress/, 'dress'],
          [/jean|denim/, 'jeans'],
          [/trainer|sneaker|shoe/, 'sneakers'],
          [/cap|accessor/, 'cap'],
          [/tee|t-shirt/, 'tshirt'],
          [/shirt/, 'shirt'],
        ].find(([re]) => re.test(text));
        const kw = match ? match[1] : 'fashion';
        el.dataset.fallback = '1';
        el.src = `https://loremflickr.com/600/800/${kw},fashion?lock=${hash(el.src) % 1000}`;
      } else if (step === 1) {
        el.dataset.fallback = '2';
        el.src = PLACEHOLDER;
      }
    },
    true
  );
}
