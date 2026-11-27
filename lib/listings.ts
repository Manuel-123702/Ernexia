import { prisma } from '@/lib/db/prisma';

export async function uniqueListingSlug(title: string, excludeId?: string): Promise<string> {
  const base =
    title
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'listing';
  let slug = base;
  let i = 1;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const [p, s] = await Promise.all([
      prisma.product.findUnique({ where: { slug } }),
      prisma.service.findUnique({ where: { slug } }),
    ]);
    if ((!p || p.id === excludeId) && (!s || s.id === excludeId)) return slug;
    slug = `${base}-${++i}`;
  }
}
