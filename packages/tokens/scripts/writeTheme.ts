// `npm run tokens`: writes theme.css from the tokens. Node runs this file as it is (see the README).
import { writeFileSync } from 'node:fs';
import { buildThemeCss } from '../src/themeCss.ts';

const target = new URL('../theme.css', import.meta.url);
writeFileSync(target, buildThemeCss());
console.log(`Wrote ${target.pathname}`);
