import { Router } from 'express';

// Generates clean studio-style SVG product images: /img/:category/:hex/:variant.svg
// Lets the store look complete out of the box. Replace with real photos via the admin panel
// (paste image URLs) or by uploading to Cloudinary/S3.
const router = Router();

const SHAPES = {
  't-shirts': `<path d="M215 230 L262 202 Q300 240 338 202 L385 230 L455 298 L415 342 L385 320 L385 630 L215 630 L215 320 L185 342 L145 298 Z"/>
    <path d="M262 202 Q300 252 338 202" fill="none"/>
    <rect x="318" y="282" width="38" height="14" rx="2" fill="rgba(255,255,255,.6)" stroke="none"/>`,
  hoodies: `<path d="M225 245 Q228 170 300 162 Q372 170 375 245 L440 275 L478 530 L436 540 L402 360 L402 640 L198 640 L198 360 L164 540 L122 530 L160 275 Z"/>
    <path d="M255 250 Q300 290 345 250 Q340 195 300 190 Q260 195 255 250 Z" fill="rgba(0,0,0,.22)"/>
    <path d="M240 500 L360 500 L375 575 L225 575 Z" fill="none"/>
    <path d="M285 280 L282 350 M315 280 L318 350" fill="none"/>`,
  jackets: `<path d="M235 215 L300 235 L365 215 L440 255 L480 540 L438 550 L405 360 L408 650 L192 650 L195 360 L162 550 L120 540 L160 255 Z"/>
    <path d="M235 215 Q300 180 365 215 L360 235 Q300 210 240 235 Z" fill="rgba(0,0,0,.2)"/>
    <path d="M300 235 V650" fill="none"/>
    <path d="M198 330 H402 M197 410 H403 M196 490 H404 M195 570 H405" fill="none" stroke="rgba(0,0,0,.18)"/>`,
  shirts: `<path d="M225 220 L268 202 L300 230 L332 202 L375 220 L440 270 L470 530 L430 538 L400 350 L400 640 L200 640 L200 350 L170 538 L130 530 L160 270 Z"/>
    <path d="M268 202 L285 255 L300 230 L315 255 L332 202" fill="rgba(255,255,255,.35)"/>
    <path d="M300 235 V640" fill="none"/>
    <g fill="rgba(255,255,255,.75)" stroke="none"><circle cx="300" cy="290" r="4"/><circle cx="300" cy="360" r="4"/><circle cx="300" cy="430" r="4"/><circle cx="300" cy="500" r="4"/><circle cx="300" cy="570" r="4"/></g>`,
  dresses: `<path d="M262 170 L272 170 L282 220 Q300 232 318 220 L328 170 L338 170 L352 280 Q340 310 356 340 L450 650 Q300 680 150 650 L244 340 Q260 310 248 280 Z"/>
    <path d="M246 340 Q300 360 354 340" fill="none"/>`,
  jeans: `<path d="M215 190 L385 190 L400 660 L322 660 L300 350 L278 660 L200 660 Z"/>
    <path d="M213 225 H387" fill="none"/>
    <path d="M228 225 Q235 280 280 288 M372 225 Q365 280 320 288" fill="none" stroke="rgba(255,255,255,.45)"/>
    <path d="M300 225 V320" fill="none"/>`,
  shoes: `<path d="M120 500 Q125 410 210 405 Q250 430 290 425 L330 440 Q420 465 470 480 Q500 492 490 530 L120 530 Z"/>
    <rect x="115" y="528" width="380" height="26" rx="8" fill="#f6f3ee"/>
    <path d="M230 425 L260 470 M260 425 L290 468 M290 430 L318 470" fill="none" stroke="rgba(255,255,255,.75)"/>`,
  accessories: `<path d="M170 460 Q175 310 300 305 Q425 310 430 460 Z"/>
    <path d="M170 460 L500 460 Q505 498 440 496 L170 482 Z" fill="rgba(0,0,0,.25)"/>
    <path d="M300 305 Q285 380 290 460" fill="none"/>
    <circle cx="300" cy="307" r="8"/>
    <rect x="318" y="370" width="60" height="22" rx="3" fill="rgba(255,255,255,.6)" stroke="none"/>`,
};

router.get('/:category/:hex/:file', (req, res) => {
  const hex = /^[0-9a-fA-F]{6}$/.test(req.params.hex) ? `#${req.params.hex}` : '#333333';
  const shape = SHAPES[req.params.category] || SHAPES['t-shirts'];
  const alt = String(req.params.file).startsWith('2');
  const bg = alt ? '#e3ded6' : '#efebe5';
  const flip = alt ? 'translate(600,0) scale(-1,1)' : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="600" height="800">
  <rect width="600" height="800" fill="${bg}"/>
  <ellipse cx="300" cy="${req.params.category === 'shoes' || req.params.category === 'accessories' ? 575 : 700}" rx="180" ry="14" fill="rgba(0,0,0,.07)"/>
  <g transform="${flip}" fill="${hex}" stroke="rgba(0,0,0,.28)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${shape}</g>
</svg>`;
  res.set('Content-Type', 'image/svg+xml').set('Cache-Control', 'public, max-age=86400').send(svg);
});

export default router;
