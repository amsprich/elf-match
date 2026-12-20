import { writeFileSync } from "node:fs";
const people = [
  ["tinsel","Tinsel","#2f5d50","#8fd6b4"],
  ["noelle","Noelle","#6b2f4f","#f0a6c7"],
  ["pepper","Pepper","#7a2f2f","#f3a68c"],
  ["holly","Holly","#1f4a3a","#7fd1a8"],
  ["garland","Garland","#2b3f6b","#9fc0f2"],
  ["clementine","Clementine","#7a4a1f","#f5c48f"],
  ["winnie","Winnie","#3d2a6b","#bfa6f2"],
  ["bells","Bells","#6b1f3a","#f29fb8"],
  ["juniper","Juniper","#20514f","#8fd9d6"],
  ["marzi","Marzi","#5c4a12","#e8cf7a"],
];
for (const [slug, name, dark, light] of people) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1120" width="800" height="1120">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0.6" y2="1">
      <stop offset="0%" stop-color="${light}"/>
      <stop offset="100%" stop-color="${dark}"/>
    </linearGradient>
  </defs>
  <rect width="800" height="1120" fill="url(#g)"/>
  <g fill="#ffffff" opacity="0.22">
    <circle cx="400" cy="330" r="112"/>
    <path d="M400 466c-118 0-196 75-216 181h432c-20-106-98-181-216-181z"/>
    <path d="M295 292c-42-29-77-35-77-35s13 35 48 61z"/>
    <path d="M505 292c42-29 77-35 77-35s-13 35-48 61z"/>
  </g>
  <text x="400" y="700" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="24" letter-spacing="4" fill="#ffffff" opacity="0.4">PHOTO COMING SOON</text>
</svg>`;
  writeFileSync(`public/candidates/${slug}.svg`, svg);
}
console.log("wrote", people.length);
