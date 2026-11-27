/**
 * Platform settings catalogue.
 *
 * These keys are the only ones the admin console may write. Defaults are applied
 * when no database row exists, so the platform has sane behaviour before an
 * administrator ever changes anything.
 */

export type SettingType = 'text' | 'textarea' | 'boolean' | 'number' | 'url';

export interface SettingDefinition {
  key: string;
  label: string;
  description: string;
  type: SettingType;
  value: string;
  group: 'Discovery' | 'Support' | 'Payments' | 'Operations';
}

export const SETTING_CATALOG: SettingDefinition[] = [
  {
    key: 'platform_notice',
    label: 'Platform notice',
    description: 'Short banner message shown on the public homepage. Leave blank to hide.',
    type: 'textarea',
    value: '',
    group: 'Discovery',
  },
  {
    key: 'support_email',
    label: 'Support email',
    description: 'Public support address used on contact and legal pages.',
    type: 'text',
    value: 'support@ernexia.cm',
    group: 'Support',
  },
  {
    key: 'support_whatsapp',
    label: 'Support WhatsApp',
    description: 'WhatsApp line displayed to sellers who need help.',
    type: 'text',
    value: '+237 6 00 00 00 00',
    group: 'Support',
  },
  {
    key: 'featured_rotation_days',
    label: 'Featured rotation (days)',
    description: 'How long a featured placement remains before review.',
    type: 'number',
    value: '30',
    group: 'Discovery',
  },
  {
    key: 'discovery_fallback_enabled',
    label: 'Editorial fallback',
    description:
      'Show curated editorial directory entries when the database is unreachable. Never invents businesses.',
    type: 'boolean',
    value: 'true',
    group: 'Discovery',
  },
  {
    key: 'maintenance_mode',
    label: 'Maintenance mode',
    description: 'Display a maintenance notice on public discovery pages.',
    type: 'boolean',
    value: 'false',
    group: 'Operations',
  },
  {
    key: 'payment_sandbox_visible',
    label: 'Sandbox payment shortcuts',
    description:
      'Allow the sandbox confirmation screen. Must be false in production with live providers.',
    type: 'boolean',
    value: 'true',
    group: 'Payments',
  },
  {
    key: 'payment_provider_label',
    label: 'Payment provider label',
    description: 'Human-readable provider name shown during checkout.',
    type: 'text',
    value: 'Mobile Money',
    group: 'Payments',
  },
  {
    key: 'listing_review_sla_hours',
    label: 'Listing review SLA (hours)',
    description: 'Target time for moderating new or edited listings.',
    type: 'number',
    value: '24',
    group: 'Operations',
  },
];

export const SETTING_GROUPS: SettingDefinition['group'][] = [
  'Discovery',
  'Support',
  'Payments',
  'Operations',
];
