export function WhatsAppIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="12" fill="#25D366" />
      <path
        d="M17.5 14.38c-.3-.15-1.78-.88-2.06-.98-.28-.1-.48-.15-.68.15-.2.3-.78.98-.95 1.18-.18.2-.35.23-.65.08-.3-.15-1.27-.47-2.42-1.5-.9-.8-1.5-1.78-1.68-2.08-.17-.3-.02-.46.13-.6.14-.14.3-.35.45-.53.15-.17.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.68-1.63-.93-2.23-.24-.58-.49-.5-.68-.51h-.58c-.2 0-.53.08-.8.38-.28.3-1.06 1.04-1.06 2.53s1.08 2.94 1.24 3.14c.15.2 2.13 3.25 5.16 4.56.72.31 1.28.5 1.72.64.72.23 1.38.2 1.9.12.58-.09 1.78-.73 2.03-1.43.25-.7.25-1.3.18-1.43-.08-.12-.28-.2-.58-.35z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function FacebookIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="12" fill="#1877F2" />
      <path
        d="M13.5 8.5V7c0-.55.45-1 1-1h1.5V3.5h-2c-2.2 0-3.5 1.34-3.5 3.5v1.5H8.5V11H10.5V19.5h3V11H15.5l.5-2.5h-2.5z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function InstagramIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <defs>
        <radialGradient id="ig-grad" cx="20%" cy="105%" r="130%">
          <stop offset="0%" stopColor="#fdf497" />
          <stop offset="15%" stopColor="#fdf497" />
          <stop offset="45%" stopColor="#fd5949" />
          <stop offset="60%" stopColor="#d6249f" />
          <stop offset="90%" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <rect width="24" height="24" rx="12" fill="url(#ig-grad)" />
      <rect x="5.5" y="5.5" width="13" height="13" rx="4" stroke="#FFFFFF" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="3.2" stroke="#FFFFFF" strokeWidth="1.8" />
      <circle cx="15.8" cy="8.2" r="0.9" fill="#FFFFFF" />
    </svg>
  );
}

export function LinkedInIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <rect width="24" height="24" rx="12" fill="#0A66C2" />
      <path
        d="M6 9.5h2.5V18H6V9.5zM7.25 5.5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5-1.5-.67-1.5-1.5.67-1.5 1.5-1.5zM10.5 9.5H13v1.2h.04c.35-.66 1.2-1.35 2.46-1.35 2.63 0 3.12 1.73 3.12 3.98V18H16v-4.14c0-.99-.02-2.26-1.38-2.26-1.38 0-1.59 1.08-1.59 2.19V18h-2.53V9.5z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function TwitterXIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <rect width="24" height="24" rx="12" fill="#000000" />
      <path
        d="M14.7 6.5h1.8l-3.9 4.5 4.6 6.1h-3.6l-2.8-3.7-3.2 3.7H5.8l4.2-4.8L5.5 6.5h3.7l2.6 3.4 2.9-3.4zm-.6 9.5h1l-6.4-8.5h-1.1l6.5 8.5z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function YouTubeIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <rect width="24" height="24" rx="12" fill="#FF0000" />
      <path
        d="M17.5 9.5a1.8 1.8 0 0 0-1.2-1.2C15.2 8 12 8 12 8s-3.2 0-4.3.3c-.6.2-1.1.6-1.2 1.2-.3 1.1-.3 3.5-.3 3.5s0 2.4.3 3.5c.2.6.6 1.1 1.2 1.2 1.1.3 4.3.3 4.3.3s3.2 0 4.3-.3a1.8 1.8 0 0 0 1.2-1.2c.3-1.1.3-3.5.3-3.5s0-2.4-.3-3.5zm-7 4.5v-4l3.5 2-3.5 2z"
        fill="#FFFFFF"
      />
    </svg>
  );
}
