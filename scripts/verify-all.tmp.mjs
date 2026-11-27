import { readFileSync } from 'node:fs';

const env = readFileSync('.env', 'utf8');
const get = (key) => env.match(new RegExp(`^${key}="?([^"\\n]+)`, 'm'))?.[1];
const BASE = 'http://localhost:3002';
const cookieFrom = (res) =>
  (res.headers.getSetCookie?.() ?? []).map((c) => c.split(';')[0]).join('; ') ||
  (res.headers.get('set-cookie')?.split(';')[0] ?? '');

async function timing(label, fn) {
  const start = Date.now();
  const value = await fn();
  console.log(label, Date.now() - start, 'ms', value);
}

async function main() {
  const pages = ['/', '/explore', '/categories', '/business/ensky-solar-douala', '/pricing', '/faq', '/about'];
  for (const path of pages) {
    await timing(path, async () => {
      const res = await fetch(BASE + path);
      const html = await res.text();
      return `${res.status} ${html.length}B images:${(html.match(/background-image:url\(/g) ?? []).length}`;
    });
  }

  await timing('/api/directory', async () => {
    const res = await fetch(BASE + '/api/directory');
    const json = await res.json();
    return `${res.status} source=${json.source} degraded=${json.degraded} count=${json.count}`;
  });

  const admin = await fetch(BASE + '/api/auth/admin', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      email: get('ERNEXIA_ADMIN_EMAIL'),
      password: get('ERNEXIA_ADMIN_PASSWORD'),
    }),
  });
  const adminBody = await admin.json().catch(() => ({}));
  const adminCookie = cookieFrom(admin);
  console.log('admin login', admin.status, adminBody.role ?? adminBody.message);

  if (adminCookie) {
    await timing('/api/admin/data', async () => {
      const res = await fetch(BASE + '/api/admin/data', { headers: { cookie: adminCookie } });
      const json = await res.json().catch(() => ({}));
      return `${res.status} ` + JSON.stringify({
        businesses: json.activeBusinesses,
        products: json.totalProducts,
        services: json.totalServices,
        sellers: json.totalSellers,
        subs: json.activeSubscriptions,
      });
    });
  }

  const seller = await fetch(BASE + '/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'seller@ernexia.cm', password: 'demo1234' }),
  });
  const sellerBody = await seller.json().catch(() => ({}));
  const sellerCookie = cookieFrom(seller);
  console.log('seller login', seller.status, sellerBody.user?.role ?? sellerBody.message);

  if (sellerCookie) {
    await timing('/api/seller/data', async () => {
      const res = await fetch(BASE + '/api/seller/data', { headers: { cookie: sellerCookie } });
      const json = await res.json().catch(() => ({}));
      return `${res.status} ` + JSON.stringify({
        businesses: json.businesses?.length,
        products: json.products?.length,
        services: json.services?.length,
        plan: json.planCode,
      });
    });
    const page = await fetch(BASE + '/dashboard', { headers: { cookie: sellerCookie } });
    console.log('/dashboard', page.status, (await page.text()).length, 'B');
  }

  const page = await fetch(BASE + '/admin', { headers: { cookie: adminCookie } });
  console.log('/admin', page.status, (await page.text()).length, 'B');
  console.log('/api/admin/data unauth', (await fetch(BASE + '/api/admin/data')).status);
}

main();
