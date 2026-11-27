import fs from 'node:fs';
import { CAMEROON_CITIES } from '../lib/cameroon-geography';

fs.mkdirSync('data', { recursive: true });
fs.writeFileSync(
  'data/cameroon-cities.json',
  JSON.stringify(
    CAMEROON_CITIES.map(({ name, region, division, isMajorHub }) => ({
      name,
      region,
      division: division ?? null,
      isMajorHub: Boolean(isMajorHub),
    })),
    null,
    1,
  ),
);
console.log(`cities=${CAMEROON_CITIES.length}`);
