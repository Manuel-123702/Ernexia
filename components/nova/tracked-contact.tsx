'use client';

import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { whatsappHref } from '@/lib/format';

function siteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://ernexia.cm';
  return raw.replace(/\/$/, '');
}

export type ContactChannel = 'WHATSAPP_CLICK' | 'PHONE_CLICK' | 'WEBSITE_CLICK';

/** Fire-and-forget beacon; never blocks or delays the contact action. */
export function trackContact(payload: {
  slug: string;
  eventType: ContactChannel;
  listingType?: 'BUSINESS' | 'PRODUCT' | 'SERVICE';
  listingId?: string;
}) {
  const body = JSON.stringify(payload);
  try {
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      const blob = new Blob([body], { type: 'application/json' });
      if (navigator.sendBeacon('/api/analytics/event', blob)) return;
    }
  } catch {
    /* fall through to fetch */
  }
  void fetch('/api/analytics/event', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body,
    keepalive: true,
  }).catch(() => {});
}

/** Builds the message a buyer sends, including the profile they came from. */
export function whatsappMessage({
  businessName,
  slug,
  offeringName,
  kind,
}: {
  businessName: string;
  slug: string;
  offeringName?: string;
  kind?: 'product' | 'service';
}): string {
  const lines = [`Hello ${businessName}, I found your business on ERNEXIA.`];
  if (offeringName) {
    lines.push(
      `I would like to know more about the ${kind === 'service' ? 'service' : 'product'} "${offeringName}".`,
    );
  } else {
    lines.push('I would like to know more about what you offer.');
  }
  lines.push(`Found on: ${siteUrl()}/business/${slug}`);
  return lines.join('\n');
}

type BaseProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'onClick'> & {
  slug: string;
  children: ReactNode;
  listingType?: 'BUSINESS' | 'PRODUCT' | 'SERVICE';
  listingId?: string;
};

export function WhatsAppLink({
  slug,
  phone,
  businessName,
  offeringName,
  kind,
  listingType,
  listingId,
  children,
  ...rest
}: BaseProps & {
  phone: string;
  businessName: string;
  offeringName?: string;
  kind?: 'product' | 'service';
}) {
  return (
    <a
      {...rest}
      href={whatsappHref(phone, whatsappMessage({ businessName, slug, offeringName, kind }))}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackContact({ slug, eventType: 'WHATSAPP_CLICK', listingType, listingId })}
    >
      {children}
    </a>
  );
}

export function PhoneLink({
  slug,
  phone,
  listingType,
  listingId,
  children,
  ...rest
}: BaseProps & { phone: string }) {
  return (
    <a
      {...rest}
      href={`tel:${phone.replace(/\s+/g, '')}`}
      onClick={() => trackContact({ slug, eventType: 'PHONE_CLICK', listingType, listingId })}
    >
      {children}
    </a>
  );
}

export function WebsiteLink({
  slug,
  href,
  listingType,
  listingId,
  children,
  ...rest
}: BaseProps & { href: string }) {
  return (
    <a
      {...rest}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackContact({ slug, eventType: 'WEBSITE_CLICK', listingType, listingId })}
    >
      {children}
    </a>
  );
}
