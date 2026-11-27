import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const osmParser = require('osm-pbf-parser');

const KEYS = new Set(['shop', 'amenity', 'office', 'craft', 'tourism', 'leisure', 'healthcare']);

const counts = new Map();
const samples = new Map();
const places = new Map();
let named = 0;
let total = 0;

const stream = fs.createReadStream('data/cameroon-latest.osm.pbf');
const parser = osmParser();

stream.pipe(parser);

parser.on('data', (items) => {
  for (const item of items) {
    total++;
    const tags = item.tags || {};
    const name = tags.name || tags['name:en'] || tags['name:fr'];
    if (item.type === 'node' && name) {
      for (const key of KEYS) {
        const value = tags[key];
        if (!value) continue;
        const id = `${key}=${value}`;
        counts.set(id, (counts.get(id) || 0) + 1);
        if (!samples.has(id)) samples.set(id, []);
        const list = samples.get(id);
        if (list.length < 5) list.push(name);
      }
      if (tags.place && ['city', 'town', 'village', 'suburb'].includes(tags.place)) {
        const id = `${tags.place}:${name}`;
        if (!places.has(id)) places.set(id, { name, place: tags.place, lat: item.lat, lon: item.lon });
      }
    }
    if (name) named++;
  }
});

parser.on('end', () => {
  const tagCounts = [...counts.entries()]
    .map(([tag, count]) => ({ tag, count, samples: samples.get(tag) }))
    .sort((a, b) => b.count - a.count);
  const output = {
    scannedAt: new Date().toISOString(),
    totalItems: total,
    namedItems: named,
    tagCounts,
    places: [...places.values()],
  };
  fs.mkdirSync('data', { recursive: true });
  fs.writeFileSync('data/osm-scan.json', JSON.stringify(output, null, 1));
  console.log(`items=${total} named=${named} tags=${tagCounts.length} places=${places.size}`);
});

parser.on('error', (error) => {
  console.error(error);
  process.exit(1);
});
