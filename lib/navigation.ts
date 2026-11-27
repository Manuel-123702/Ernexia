/**
 * ERNEXIA Navigation Route Registry
 * Mandatory requirement: Exactly ONE WORD per navbar navigation link.
 */

export const NAV_LINKS = [
  { label: 'Explore', href: '/explore' },
  { label: 'Categories', href: '/categories' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
] as const;

export const FOOTER_DISCOVERY_LINKS = [
  { label: 'Master Directory', href: '/explore' },
  { label: 'Browse Categories', href: '/categories' },
  { label: 'Featured companies', href: '/explore?filter=featured' },
  { label: 'Saved shortlist', href: '/saved' },
  { label: 'Pricing Plans', href: '/pricing' },
] as const;

export const FOOTER_COMPANY_LINKS = [
  { label: 'About ERNEXIA', href: '/about' },
  { label: 'Contact & Support', href: '/contact' },
  { label: 'Frequently Asked Questions', href: '/faq' },
] as const;

export const FOOTER_LEGAL_LINKS = [
  { label: 'Terms of Service', href: '/terms' },
  { label: 'Privacy Policy', href: '/privacy' },
] as const;

export const REGISTER_HREF = '/register';
export const LOGIN_HREF = '/login';
export const ADMIN_LOGIN_HREF = '/admin/login';
export const SELLER_DASHBOARD_HREF = '/dashboard';
export const ADMIN_DASHBOARD_HREF = '/admin';
export const FORGOT_PASSWORD_HREF = '/forgot-password';
export const FAQ_HREF = '/faq';
export const TERMS_HREF = '/terms';
export const PRIVACY_HREF = '/privacy';
export const ABOUT_HREF = '/about';
export const CONTACT_HREF = '/contact';
export const PRICING_HREF = '/pricing';
export const EXPLORE_HREF = '/explore';
export const CATEGORIES_HREF = '/categories';
