import { readFileSync } from 'node:fs';
import net from 'node:net';

const env = readFileSync('.env', 'utf8');
const match = env.match(/^DATABASE_URL="?([^"\n]+)/m);
if (!match) throw new Error('DATABASE_URL missing');
const url = new URL(match[1]);
const hosts = [url.hostname, url.hostname.replace('-pooler', '')];

for (const host of hosts) {
  await new Promise((resolve) => {
    const socket = net.connect({ host, port: 5432, timeout: 6000 }, () => {
      console.log(host, 'tcp open');
      socket.destroy();
      resolve();
    });
    socket.on('timeout', () => {
      console.log(host, 'tcp timeout');
      socket.destroy();
      resolve();
    });
    socket.on('error', (err) => {
      console.log(host, 'tcp error', err.message);
      resolve();
    });
  });
}
