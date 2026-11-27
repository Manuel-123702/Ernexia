import { prisma } from '@/lib/db/prisma';

/** Shape consumed by public discovery UI (directory, explore, business pages). */
export interface DirectoryOffering {
  id: string;
  kind: 'product' | 'service';
  name: string;
  description: string;
  price?: number | null;
  currency?: string;
  sortOrder: number;
}

export interface DirectoryBusiness {
  id: string;
  slug: string;
  name: string;
  sector: string;
  categorySlug: string;
  city: string;
  region: string;
  locality?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  description: string;
  /** Empty string when no WhatsApp tag exists in the public source. */
  whatsappNumber: string;
  phone?: string;
  email?: string;
  website?: string;
  logoUrl?: string;
  coverImageUrl?: string;
  isFeatured: boolean;
  verifiedBadge: boolean;
  sourceUrl?: string;
  reviewedOn?: string;
  offerings: DirectoryOffering[];
}

const businessInclude = {
  category: true,
  products: { where: { status: 'PUBLISHED' }, orderBy: { sortOrder: 'asc' as const } },
  services: { where: { status: 'PUBLISHED' }, orderBy: { sortOrder: 'asc' as const } },
};

type BusinessWithRelations = Awaited<
  ReturnType<typeof prisma.business.findMany<{ include: typeof businessInclude }>>
>[number];

export function toDirectoryBusiness(b: BusinessWithRelations): DirectoryBusiness {
  const offerings: DirectoryOffering[] = [
    ...b.products.map((p) => ({
      id: p.id,
      kind: 'product' as const,
      name: p.title,
      description: p.description,
      price: p.price === null ? null : Number(p.price),
      currency: p.currency,
      sortOrder: p.sortOrder,
    })),
    ...b.services.map((s) => ({
      id: s.id,
      kind: 'service' as const,
      name: s.title,
      description: s.description,
      price: s.startingPrice === null ? null : Number(s.startingPrice),
      currency: s.currency,
      sortOrder: s.sortOrder,
    })),
  ].sort((a, b2) => a.sortOrder - b2.sortOrder);

  return {
    id: b.id,
    slug: b.slug,
    name: b.name,
    sector: b.category?.label ?? 'Other',
    categorySlug: b.categorySlug,
    city: b.city,
    region: b.region ?? '',
    locality: b.locality ?? undefined,
    address: b.address ?? undefined,
    latitude: b.latitude ?? undefined,
    longitude: b.longitude ?? undefined,
    description: b.description,
    whatsappNumber: b.whatsappNumber ?? '',
    phone: b.phone ?? undefined,
    email: b.email ?? undefined,
    website: b.website ?? undefined,
    logoUrl: b.logoUrl ?? undefined,
    coverImageUrl: b.coverImageUrl ?? undefined,
    isFeatured: b.isFeatured,
    verifiedBadge: b.verifiedBadge,
    sourceUrl: b.sourceUrl ?? undefined,
    reviewedOn: b.reviewedOn ? b.reviewedOn.toISOString().slice(0, 10) : undefined,
    offerings,
  };
}

/** Public directory listing — only ACTIVE, non-suspended businesses. */
export async function listDirectoryBusinesses(): Promise<DirectoryBusiness[]> {
  const businesses = await prisma.business.findMany({
    where: { status: 'ACTIVE' },
    include: businessInclude,
    orderBy: [{ isFeatured: 'desc' }, { sortOrder: 'asc' }, { createdAt: 'desc' }],
    take: 1000,
  });
  return businesses.map(toDirectoryBusiness);
}

export async function getDirectoryBusinessBySlug(slug: string): Promise<DirectoryBusiness | null> {
  const b = await prisma.business.findFirst({
    where: { slug },
    include: businessInclude,
  });
  return b ? toDirectoryBusiness(b) : null;
}
