import { readFileSync } from 'node:fs';
import dns from 'node:dns/promises';
import net from 'node:net';

for (const line of readFileSync('.env','utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"\n]*)"?\s*$/);
  if (!m) continue;
  if (m[1] !== 'DATABASE_URL' && m[1] !== 'DIRECT_URL') continue;
  const u = new URL(m[2]);
  console.log(m[1], 'host:', u.hostname, 'params:', [...u.searchParams.keys()].join(','));
  try {
    const addrs = await dns.resolve4(u.hostname).catch(async () => (await dns.lookup(u.hostname, { all: true })).map(x=>x.address));
    console.log('  resolved:', addrs);
    for (const ip of addrs) {
      const ok = await new Promise((res) => {
        const s = net.connect({ host: ip, port: Number(u.port || 5432) });
        s.setTimeout(4000);
        s.on('connect', () => { s.destroy(); res(true); });
        s.on('error', () => res(false));
        s.on('timeout', () => { s.destroy(); res(false); });
      });
      console.log('  tcp', ip, ok ? 'OK' : 'FAIL');
    }
  } catch (e) { console.log('  dns error', e.message); }
}
