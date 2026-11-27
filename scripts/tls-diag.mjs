import dns from 'node:dns/promises';
import tls from 'node:tls';
const hosts = [
 'ep-spring-breeze-bend696s-pooler.c-9.us-east-2.aws.neon.tech',
 'ep-spring-breeze-bend696s.c-9.us-east-2.aws.neon.tech',
 'c-9.us-east-2.aws.neon.tech',
];
for (const h of hosts) {
  let ips = [];
  try { ips = await dns.resolve4(h); } catch { try { ips = (await dns.lookup(h,{all:true})).map(x=>x.address); } catch { ips = []; } }
  console.log('\nHOST', h, ips);
  for (const ip of ips) {
    await new Promise((resolve) => {
      const s = tls.connect({ host: ip, servername: h, port: 5432, rejectUnauthorized: false, timeout: 6000 }, () => {
        const c = s.getPeerCertificate();
        console.log('  ', ip, 'TLS OK, CN=', c.subject?.CN, 'issuer=', c.issuer?.O);
        s.end(); resolve();
      });
      s.on('error', (e) => { console.log('  ', ip, 'TLS FAIL', e.code || e.message); resolve(); });
      s.on('timeout', () => { console.log('  ', ip, 'TLS TIMEOUT'); s.destroy(); resolve(); });
    });
  }
}
