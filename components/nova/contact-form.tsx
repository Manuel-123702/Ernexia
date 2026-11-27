'use client';

import { useState } from 'react';
import { ArrowRight, Mail, Send } from 'lucide-react';
import { Combobox } from '@/components/nova/combobox';
import { FieldMessage, fieldClass } from '@/components/nova/field-message';
import { focusFirstInvalid } from '@/lib/form-utils';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const CONTACT_TOPICS = [
  'General enquiry',
  'Claim or correct a business profile',
  'Partnership',
  'Payment or billing issue',
  'Accessibility or bug report',
  'Press',
];

export function ContactForm({ recipient }: { recipient: string }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('General enquiry');
  const [message, setMessage] = useState('');
  const [opened, setOpened] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function clearField(key: string) {
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setOpened(false);

    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'Enter your name.';
    if (!email.trim()) next.email = 'Enter your email address.';
    else if (!EMAIL_PATTERN.test(email.trim())) next.email = 'Enter a valid email address.';
    if (!message.trim()) next.message = 'Write a short message.';
    if (Object.keys(next).length > 0) {
      setErrors(next);
      focusFirstInvalid(['contact-name', 'contact-email', 'contact-message']);
      return;
    }
    setErrors({});

    const subject = `[ERNEXIA] ${topic} — ${name || 'Website enquiry'}`;
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Topic: ${topic}`,
      '',
      message,
      '',
      '— Sent from the ERNEXIA contact page',
    ].join('\n');
    window.location.href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setOpened(true);
  }

  return (
    <form onSubmit={submit} noValidate className="panel p-5 sm:p-6">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="field-label">
            Your name
          </label>
          <input
            id="contact-name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              clearField('name');
            }}
            required
            className={fieldClass(Boolean(errors.name))}
            aria-invalid={Boolean(errors.name) || undefined}
            placeholder="e.g. Aïcha N."
          />
          <FieldMessage>{errors.name}</FieldMessage>
        </div>
        <div>
          <label htmlFor="contact-email" className="field-label">
            Email address
          </label>
          <input
            id="contact-email"
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              clearField('email');
            }}
            required
            className={fieldClass(Boolean(errors.email))}
            aria-invalid={Boolean(errors.email) || undefined}
            placeholder="you@example.com"
          />
          <FieldMessage>{errors.email}</FieldMessage>
        </div>
      </div>

      <div className="mt-3">
        <label htmlFor="contact-topic" className="field-label">
          What is this about?
        </label>
        <Combobox
          id="contact-topic"
          value={topic}
          onChange={setTopic}
          options={CONTACT_TOPICS.map((option) => ({ value: option, label: option }))}
          placeholder="Choose a topic or type your own"
          allowCustom
          emptyHint="No topic matches — keep typing to use your own wording."
        />
      </div>

      <div className="mt-3">
        <label htmlFor="contact-message" className="field-label">
          Message
        </label>
        <textarea
          id="contact-message"
          value={message}
          onChange={(event) => {
            setMessage(event.target.value);
            clearField('message');
          }}
          required
          rows={6}
          className={fieldClass(Boolean(errors.message), 'resize-y')}
          aria-invalid={Boolean(errors.message) || undefined}
          placeholder="Tell us what you need. Include a business name or link if relevant."
        />
        <FieldMessage>{errors.message}</FieldMessage>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="inline-flex items-start gap-2 text-[0.68rem] leading-snug text-[var(--nova-faint)]">
          <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          This form opens your email app with the message prepared. Nothing is sent until you press
          send there.
        </p>
        <button type="submit" className="btn btn-solar shrink-0 text-xs">
          <Send className="h-3.5 w-3.5" />
          Prepare email
        </button>
      </div>

      {opened ? (
        <p className="mt-3 rounded-xl border border-[var(--nova-lime)]/30 bg-[var(--nova-lime)]/10 px-3 py-2 text-[0.72rem] font-semibold text-[var(--nova-lime)]">
          Your email app should now be open. If nothing happened, write to {recipient} directly.
        </p>
      ) : null}

      <p className="mt-3 inline-flex items-center gap-1 text-[0.65rem] text-[var(--nova-faint)]">
        Prefer WhatsApp? Use the contact panel beside this form.
        <ArrowRight className="h-3 w-3" />
      </p>
    </form>
  );
}
