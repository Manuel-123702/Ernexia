'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { CURATED_SECURITY_QUESTIONS } from '@/lib/auth/security-questions-data';
import { BUSINESS_TYPE_OPTIONS, validateStep } from '@/lib/register/schema';
import { CATEGORY_META } from '@/lib/constants/categories';
import { CAMEROON_CITIES, CAMEROON_REGIONS } from '@/lib/cameroon-geography';
import { Combobox } from '@/components/nova/combobox';
import { FieldMessage, fieldClass } from '@/components/nova/field-message';
import { countFieldErrors, focusFirstInvalid } from '@/lib/form-utils';
import { useI18n } from '@/components/nova/i18n/locale-provider';
import type { MessageKey } from '@/lib/i18n';

type Step = 0 | 1 | 2 | 3;

interface Draft {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  q1Id: number;
  q1Answer: string;
  q2Id: number;
  q2Answer: string;
  q3Id: number;
  q3Answer: string;
  businessName: string;
  businessType: 'product' | 'service' | 'both';
  categorySlug: string;
  description: string;
  city: string;
  locality: string;
  address: string;
  whatsappNumber: string;
  termsAccepted: boolean;
}

const STEP_META: { title: MessageKey; hint: MessageKey }[] = [
  { title: 'register.stepAccount', hint: 'register.stepAccountHint' },
  { title: 'register.stepRecovery', hint: 'register.stepRecoveryHint' },
  { title: 'register.stepBusiness', hint: 'register.stepBusinessHint' },
  { title: 'register.stepReview', hint: 'register.stepReviewHint' },
];

function toValidationDraft(draft: Draft) {
  return {
    account: {
      fullName: draft.fullName,
      phone: draft.phone,
      email: draft.email,
      password: draft.password,
      confirmPassword: draft.confirmPassword,
    },
    security: {
      slots: [
        { questionId: draft.q1Id, answer: draft.q1Answer },
        { questionId: draft.q2Id, answer: draft.q2Answer },
        { questionId: draft.q3Id, answer: draft.q3Answer },
      ],
    },
    business: {
      name: draft.businessName,
      businessType: draft.businessType,
      categorySlug: draft.categorySlug,
      description: draft.description,
      city: draft.city,
      locality: draft.locality,
      address: draft.address,
      whatsappNumber: draft.whatsappNumber,
    },
    termsAccepted: draft.termsAccepted,
  };
}

export default function RegisterPage() {
  const router = useRouter();
  const { t } = useI18n();
  const [step, setStep] = useState<Step>(0);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');

  const [draft, setDraft] = useState<Draft>({
    fullName: '',
    email: '',
    phone: '+237 ',
    password: '',
    confirmPassword: '',
    q1Id: 1,
    q1Answer: '',
    q2Id: 2,
    q2Answer: '',
    q3Id: 3,
    q3Answer: '',
    businessName: '',
    businessType: 'both',
    categorySlug: 'supermarkets-groceries',
    description: '',
    city: '',
    locality: '',
    address: '',
    whatsappNumber: '+237 ',
    termsAccepted: false,
  });

  function set<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (Object.keys(current).length === 0) return current;
      const next = { ...current };
      const names = new Set([key as string]);
      if (/^q[123](Answer|Id)$/.test(key as string)) {
        const slot = Number((key as string)[1]) - 1;
        names.add(`security.slots.${slot}.answer`);
        names.add(`security.slots.${slot}.questionId`);
      }
      for (const errorKey of Object.keys(next)) {
        if (names.has(errorKey) || errorKey.endsWith(`.${key as string}`)) delete next[errorKey];
      }
      return next;
    });
  }

  const cityOptions = useMemo(
    () =>
      [...CAMEROON_CITIES]
        .sort((a, b) => Number(Boolean(b.isMajorHub)) - Number(Boolean(a.isMajorHub)) || a.name.localeCompare(b.name))
        .slice(0, 120),
    [],
  );

  /** Field ids in on-screen order, paired with the validation key they own. */
  const STEP_FIELDS: Record<number, Array<{ key: string; id: string }>> = {
    0: [
      { key: 'fullName', id: 'reg-name' },
      { key: 'email', id: 'reg-email' },
      { key: 'phone', id: 'reg-phone' },
      { key: 'password', id: 'reg-password' },
      { key: 'confirmPassword', id: 'reg-confirm' },
    ],
    1: [0, 1, 2].flatMap((index) => [
      { key: `slots.${index}.answer`, id: `security-answer-${index}` },
      { key: `slots.${index}.questionId`, id: `security-question-${index}` },
    ]),
    2: [
      { key: 'name', id: 'reg-business' },
      { key: 'categorySlug', id: 'reg-category' },
      { key: 'description', id: 'reg-description' },
      { key: 'city', id: 'reg-city' },
      { key: 'whatsappNumber', id: 'reg-whatsapp' },
    ],
    3: [{ key: 'termsAccepted', id: 'reg-terms' }],
  };

  /** Focus the first field that actually failed, not simply the first field. */
  function showErrors(validation: Record<string, string>, forStep: number) {
    setErrors(validation);
    setMessage(Object.values(validation)[0] ?? 'Check the highlighted fields.');
    const ids = (STEP_FIELDS[forStep] ?? [])
      .filter((field) => Boolean(validation[field.key]))
      .map((field) => field.id);
    focusFirstInvalid(ids);
  }

  function advance() {
    setMessage('');
    const validation = validateStep(step, toValidationDraft(draft));
    if (Object.keys(validation).length > 0) {
      showErrors(validation, step);
      return;
    }
    setErrors({});
    setStep((current) => Math.min(3, current + 1) as Step);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setMessage('');
    const validation = validateStep(3, toValidationDraft(draft));
    if (Object.keys(validation).length > 0) {
      showErrors(validation, 3);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: draft.fullName,
          email: draft.email,
          phone: draft.phone,
          password: draft.password,
          confirmPassword: draft.confirmPassword,
          q1Id: draft.q1Id,
          q1Answer: draft.q1Answer,
          q2Id: draft.q2Id,
          q2Answer: draft.q2Answer,
          q3Id: draft.q3Id,
          q3Answer: draft.q3Answer,
          businessName: draft.businessName,
          businessType: draft.businessType,
          categorySlug: draft.categorySlug,
          description: draft.description,
          city: draft.city,
          locality: draft.locality,
          address: draft.address,
          whatsappNumber: draft.whatsappNumber,
          termsAccepted: draft.termsAccepted,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setMessage(data.message ?? 'Registration failed. Please review your details.');
        setLoading(false);
        return;
      }
      router.push('/dashboard?welcome=true');
      router.refresh();
    } catch {
      setMessage('A network error occurred. Please try again.');
      setLoading(false);
    }
  }

  const errorFor = (key: string) => errors[key];
  const passwordScore =
    Number(draft.password.length >= 8) +
    Number(/[A-Z]/.test(draft.password)) +
    Number(/[0-9]/.test(draft.password)) +
    Number(/[^a-zA-Z0-9]/.test(draft.password));

  return (
    <div>
      <div className="flex items-center justify-between">
        <span className="eyebrow">
          <Sparkles className="h-3.5 w-3.5 text-[var(--nova-solar)]" />
          {t('register.eyebrow')}
        </span>
        <Link href="/login" className="text-[0.7rem] font-semibold text-[var(--nova-cyan)]">
          {t('register.haveAccount')}
        </Link>
      </div>

      <h1 className="mt-3 font-display text-3xl font-semibold leading-[1.05] text-[var(--nova-text)]">
        {step === 0 ? (
          <>{t('register.titleA')} <span className="text-aurora">{t('register.titleB')}</span> {t('register.titleC')}</>
        ) : (
          t(STEP_META[step].title) + '.'
        )}
      </h1>
      <p className="mt-2 text-sm text-[var(--nova-muted)]">
        {step === 0
          ? t('register.subtitle')
          : t(STEP_META[step].hint)}
      </p>

      {/* Progress */}
      <div className="mt-5 grid grid-cols-4 gap-1.5">
        {STEP_META.map((meta, index) => {
          const done = index < step;
          const active = index === step;
          return (
            <button
              key={meta.title}
              type="button"
              onClick={() => index < step && setStep(index as Step)}
              disabled={index > step}
              aria-current={active ? 'step' : undefined}
              className={`rounded-xl border px-2 py-2 text-left transition-colors ${
                active
                  ? 'border-[var(--nova-cyan)]/50 bg-[var(--nova-cyan)]/10'
                  : done
                    ? 'border-[var(--nova-lime)]/30 bg-[var(--nova-lime)]/8'
                    : 'border-[var(--nova-line)] bg-[var(--nova-panel-2)]'
              }`}
            >
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full text-[0.55rem] font-bold ${
                  done
                    ? 'bg-[var(--nova-lime)] text-[#05230f]'
                    : active
                      ? 'bg-[var(--nova-cyan)] text-[#03121a]'
                      : 'bg-[var(--nova-ink)] text-[var(--nova-faint)]'
                }`}
              >
                {done ? <Check className="h-3 w-3" /> : index + 1}
              </span>
              <span
                className={`mt-1 block truncate text-[0.62rem] font-bold uppercase tracking-[0.1em] ${
                  active ? 'text-[var(--nova-cyan)]' : done ? 'text-[var(--nova-lime)]' : 'text-[var(--nova-faint)]'
                }`}
              >
                {t(meta.title)}
              </span>
            </button>
          );
        })}
      </div>

      {message ? (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-[var(--nova-rose)]/30 bg-[var(--nova-rose)]/10 p-3 text-[0.76rem] text-[var(--nova-rose)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {message}
        </div>
      ) : null}

      <div className="panel mt-4 p-5 sm:p-6">
        {step === 0 ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              advance();
            }}
            noValidate
            className="space-y-4"
          >
            <div>
              <label htmlFor="reg-name" className="field-label">
                Full name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--nova-faint)]" />
                <input
                  id="reg-name"
                  value={draft.fullName}
                  onChange={(event) => set('fullName', event.target.value)}
                  required
                  autoComplete="name"
                  placeholder="e.g. Manuela Tchoua"
                  className={fieldClass(Boolean(errorFor('fullName')), 'pl-9')}
                  aria-invalid={Boolean(errorFor('fullName')) || undefined}
                />
              </div>
              <FieldMessage>{errorFor('fullName')}</FieldMessage>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-email" className="field-label">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--nova-faint)]" />
                  <input
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={draft.email}
                    onChange={(event) => set('email', event.target.value)}
                    placeholder="you@example.com"
                    className={fieldClass(Boolean(errorFor('email')), 'pl-9')}
                    aria-invalid={Boolean(errorFor('email')) || undefined}
                  />
                </div>
                <FieldMessage>{errorFor('email')}</FieldMessage>
              </div>
              <div>
                <label htmlFor="reg-phone" className="field-label">
                  Phone number
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--nova-faint)]" />
                  <input
                    id="reg-phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    value={draft.phone}
                    onChange={(event) => set('phone', event.target.value)}
                    placeholder="+237 6 50 00 00 00"
                    className={fieldClass(Boolean(errorFor('phone')), 'pl-9')}
                    aria-invalid={Boolean(errorFor('phone')) || undefined}
                  />
                </div>
                <FieldMessage>{errorFor('phone')}</FieldMessage>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-password" className="field-label">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--nova-faint)]" />
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={draft.password}
                    onChange={(event) => set('password', event.target.value)}
                    placeholder="At least 8 characters"
                    className={fieldClass(Boolean(errorFor('password')), 'pl-9 pr-10')}
                    aria-invalid={Boolean(errorFor('password')) || undefined}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[var(--nova-faint)] hover:text-[var(--nova-text)]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <FieldMessage>{errorFor('password')}</FieldMessage>
              </div>
              <div>
                <label htmlFor="reg-confirm" className="field-label">
                  Confirm password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--nova-faint)]" />
                  <input
                    id="reg-confirm"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={draft.confirmPassword}
                    onChange={(event) => set('confirmPassword', event.target.value)}
                    placeholder="Repeat password"
                    className={fieldClass(Boolean(errorFor('confirmPassword')), 'pl-9')}
                    aria-invalid={Boolean(errorFor('confirmPassword')) || undefined}
                  />
                </div>
                <FieldMessage>{errorFor('confirmPassword')}</FieldMessage>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {[0, 1, 2, 3].map((index) => (
                <span
                  key={index}
                  className={`h-1.5 flex-1 rounded-full ${
                    draft.password.length === 0
                      ? 'bg-[var(--nova-line)]'
                      : index < passwordScore
                        ? index < 2
                          ? 'bg-[var(--nova-solar)]'
                          : 'bg-[var(--nova-lime)]'
                        : 'bg-[var(--nova-line)]'
                  }`}
                />
              ))}
              <span className="text-[0.6rem] font-semibold text-[var(--nova-faint)]">
                {draft.password.length === 0
                  ? 'Strength'
                  : passwordScore <= 1
                    ? 'Weak'
                    : passwordScore <= 2
                      ? 'Fair'
                      : passwordScore === 3
                        ? 'Good'
                        : 'Strong'}
              </span>
            </div>

            <button type="submit" className="btn btn-solar w-full">
              Continue to recovery
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        ) : null}

        {step === 1 ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              advance();
            }}
            noValidate
            className="space-y-4"
          >
            <div className="flex items-start gap-2.5 rounded-xl border border-[var(--nova-blue)]/25 bg-[var(--nova-blue)]/10 p-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--nova-cyan)]" />
              <p className="text-[0.72rem] leading-relaxed text-[var(--nova-muted)]">
                These answers are your offline recovery key. Answers are normalised and hashed —
                they are never stored or displayed in plain text.
              </p>
            </div>
            <FieldMessage>{errorFor('slots')}</FieldMessage>

            {[
              { id: 1, question: 'q1Id', answer: 'q1Answer', label: 'Question one' },
              { id: 2, question: 'q2Id', answer: 'q2Answer', label: 'Question two' },
              { id: 3, question: 'q3Id', answer: 'q3Answer', label: 'Question three' },
            ].map((slot, index) => {
              const questionKey = slot.question as 'q1Id' | 'q2Id' | 'q3Id';
              const answerKey = slot.answer as 'q1Answer' | 'q2Answer' | 'q3Answer';
              return (
                <div key={slot.id} className="rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-3">
                  <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-[var(--nova-faint)]">
                    {slot.label}
                  </p>
                  <select
                    id={`security-question-${index}`}
                    aria-label={`${slot.label} question`}
                    value={draft[questionKey]}
                    onChange={(event) => set(questionKey, Number(event.target.value))}
                    className={fieldClass(Boolean(errorFor(`slots.${index}.questionId`)), 'mt-1.5 cursor-pointer')}
                    aria-invalid={Boolean(errorFor(`slots.${index}.questionId`)) || undefined}
                  >
                    {CURATED_SECURITY_QUESTIONS.map((question) => (
                      <option key={question.id} value={question.id}>
                        {question.question}
                      </option>
                    ))}
                  </select>
                  <input
                    id={`security-answer-${index}`}
                    aria-label={`${slot.label} answer`}
                    value={draft[answerKey]}
                    onChange={(event) => set(answerKey, event.target.value)}
                    placeholder="Your answer"
                    className={fieldClass(Boolean(errorFor(`slots.${index}.answer`)), 'mt-2')}
                    aria-invalid={Boolean(errorFor(`slots.${index}.answer`)) || undefined}
                  />
                  <FieldMessage>
                    {errorFor(`slots.${index}.answer`) ?? errorFor(`slots.${index}.questionId`)}
                  </FieldMessage>
                </div>
              );
            })}

            <div className="flex gap-2">
              <button type="button" onClick={() => setStep(0)} className="btn btn-ghost flex-1 text-xs">
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>
              <button type="submit" className="btn btn-solar flex-1 text-xs">
                Continue
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>
        ) : null}

        {step === 2 ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              advance();
            }}
            noValidate
            className="space-y-4"
          >
            <div>
              <label htmlFor="reg-business" className="field-label">
                Business name
              </label>
              <div className="relative">
                <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--nova-faint)]" />
                <input
                  id="reg-business"
                  value={draft.businessName}
                  onChange={(event) => set('businessName', event.target.value)}
                  required
                  placeholder="e.g. Kribi Ocean Fresh"
                  className={fieldClass(Boolean(errorFor('name')), 'pl-9')}
                  aria-invalid={Boolean(errorFor('name')) || undefined}
                />
              </div>
              <FieldMessage>{errorFor('name')}</FieldMessage>
            </div>

            <div>
              <span className="field-label">What does it offer?</span>
              <div className="grid grid-cols-3 gap-2">
                {BUSINESS_TYPE_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => set('businessType', option.value)}
                    aria-pressed={draft.businessType === option.value}
                    className={`rounded-xl border p-2.5 text-left transition-colors ${
                      draft.businessType === option.value
                        ? 'border-[var(--nova-cyan)]/50 bg-[var(--nova-cyan)]/10'
                        : 'border-[var(--nova-line)] bg-[var(--nova-panel-2)] hover:border-[var(--nova-line-strong)]'
                    }`}
                  >
                    <span className="block text-[0.76rem] font-bold text-[var(--nova-text)]">{option.label}</span>
                    <span className="block text-[0.62rem] text-[var(--nova-faint)]">{option.hint}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="reg-category" className="field-label">
                Sector
              </label>
              <Combobox
                id="reg-category"
                value={draft.categorySlug}
                onChange={(value) => set('categorySlug', value)}
                options={CATEGORY_META.map((category) => ({
                  value: category.slug,
                  label: category.label,
                  hint: category.short,
                  keywords: category.blurb,
                }))}
                placeholder="Search a sector…"
                allowCustom={false}
                invalid={Boolean(errorFor('categorySlug'))}
                emptyHint="No sector matches. Pick the closest activity so your business stays discoverable."
              />
              <FieldMessage>{errorFor('categorySlug')}</FieldMessage>
            </div>

            <div>
              <label htmlFor="reg-description" className="field-label">
                Short description
              </label>
              <textarea
                id="reg-description"
                value={draft.description}
                onChange={(event) => set('description', event.target.value)}
                rows={3}
                maxLength={1000}
                placeholder="What you sell, who you serve, what makes you different."
                className={fieldClass(Boolean(errorFor('description')), 'resize-y')}
                aria-invalid={Boolean(errorFor('description')) || undefined}
              />
              <div className="mt-1 flex justify-between text-[0.62rem] text-[var(--nova-faint)]">
                <span>{errorFor('description') ?? 'At least 20 characters.'}</span>
                <span>{draft.description.length}/1000</span>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-city" className="field-label">
                  City / town
                </label>
                <Combobox
                  id="reg-city"
                  value={draft.city}
                  onChange={(value) => set('city', value)}
                  options={cityOptions.map((city) => ({
                    value: city.name,
                    label: city.name,
                    hint: city.region,
                  }))}
                  placeholder="Any town in Cameroon"
                  icon={<MapPin className="h-4 w-4" />}
                  allowCustom
                  required
                  invalid={Boolean(errorFor('city'))}
                  emptyHint="Is your town missing? Keep typing — your own town name is accepted."
                />
                <FieldMessage>{errorFor('city')}</FieldMessage>
              </div>
              <div>
                <label htmlFor="reg-locality" className="field-label">
                  Neighbourhood / locality
                </label>
                <input
                  id="reg-locality"
                  value={draft.locality}
                  onChange={(event) => set('locality', event.target.value)}
                  placeholder="e.g. Bonapriso"
                  className="field"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-address" className="field-label">
                Street address
              </label>
              <input
                id="reg-address"
                value={draft.address}
                onChange={(event) => set('address', event.target.value)}
                placeholder="Optional landmark or street"
                className="field"
              />
            </div>

            <div>
              <label htmlFor="reg-whatsapp" className="field-label">
                WhatsApp number
              </label>
              <div className="relative">
                <MessageCircle className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1fbe5b]" />
                <input
                  id="reg-whatsapp"
                  type="tel"
                  value={draft.whatsappNumber}
                  onChange={(event) => set('whatsappNumber', event.target.value)}
                  required
                  placeholder="+237 6 50 00 00 00"
                  className={fieldClass(Boolean(errorFor('whatsappNumber')), 'pl-9')}
                  aria-invalid={Boolean(errorFor('whatsappNumber')) || undefined}
                />
              </div>
              <FieldMessage>{errorFor('whatsappNumber')}</FieldMessage>
            </div>

            <div className="flex gap-2">
              <button type="button" onClick={() => setStep(1)} className="btn btn-ghost flex-1 text-xs">
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>
              <button type="submit" className="btn btn-solar flex-1 text-xs">
                Review
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>
        ) : null}

        {step === 3 ? (
          <form onSubmit={submit} noValidate className="space-y-4">
            <div className="rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[var(--nova-lime)]" />
                <p className="text-[0.78rem] font-bold text-[var(--nova-text)]">{t('register.ready')}</p>
              </div>
              <dl className="mt-3 space-y-2 text-[0.74rem]">
                {[
                  [t('register.labelAccount'), `${draft.fullName} · ${draft.email}`],
                  [t('register.labelBusiness'), draft.businessName],
                  [t('register.labelSector'), CATEGORY_META.find((item) => item.slug === draft.categorySlug)?.label ?? draft.categorySlug],
                  [t('register.labelLocation'), [draft.city, draft.locality, draft.address].filter(Boolean).join(', ')],
                  [t('register.labelWhatsapp'), draft.whatsappNumber],
                  [t('register.labelPlan'), t('register.planLine')],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-start justify-between gap-3 border-t border-[var(--nova-line)] pt-2 first:border-0 first:pt-0">
                    <dt className="shrink-0 text-[var(--nova-faint)]">{label}</dt>
                    <dd className="text-right font-semibold text-[var(--nova-text)]">{value}</dd>
                  </div>
                ))}
              </dl>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="mt-3 text-[0.68rem] font-bold text-[var(--nova-cyan)]"
              >
                {t('register.editBusiness')}
              </button>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-[var(--nova-line)] bg-[var(--nova-panel-2)] p-3">
              <input
                id="reg-terms"
                type="checkbox"
                checked={draft.termsAccepted}
                onChange={(event) => set('termsAccepted', event.target.checked)}
                className={`mt-0.5 h-4 w-4 rounded accent-[var(--nova-solar)] ${
                  errorFor('termsAccepted') ? 'outline outline-2 outline-offset-2 outline-[var(--nova-rose)]' : ''
                }`}
                aria-invalid={Boolean(errorFor('termsAccepted')) || undefined}
              />
              <label htmlFor="reg-terms" className="text-[0.72rem] leading-relaxed text-[var(--nova-muted)]">
                I agree to the{' '}
                <Link href="/terms" className="font-semibold text-[var(--nova-cyan)]">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link href="/privacy" className="font-semibold text-[var(--nova-cyan)]">
                  Privacy Policy
                </Link>
                , and confirm the information is accurate.
              </label>
            </div>
            <FieldMessage>{errorFor('termsAccepted')}</FieldMessage>

            <div className="flex gap-2">
              <button type="button" onClick={() => setStep(2)} disabled={loading} className="btn btn-ghost flex-1 text-xs">
                <ArrowLeft className="h-3.5 w-3.5" />
                {t('register.back')}
              </button>
              <button type="submit" disabled={loading} className="btn btn-solar flex-1 text-xs">
                {loading ? t('register.submitting') : t('register.submit')}
                {!loading ? <Sparkles className="h-3.5 w-3.5" /> : null}
              </button>
            </div>

            <p className="flex items-center justify-center gap-1.5 text-[0.64rem] text-[var(--nova-faint)]">
              <KeyRound className="h-3 w-3" />
              {t('register.dashboardNote')}
            </p>
          </form>
        ) : null}
      </div>
    </div>
  );
}
