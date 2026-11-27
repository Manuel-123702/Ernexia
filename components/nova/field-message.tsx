import { AlertCircle } from 'lucide-react';

/**
 * Short, direct validation message rendered directly under the field that
 * failed. Pair it with `.field-invalid` on the control and `aria-invalid`.
 */
export function FieldMessage({
  children,
  id,
}: {
  children?: React.ReactNode;
  id?: string;
}) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="field-error">
      <AlertCircle className="h-3 w-3" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

/** Reusable control class that turns red when a field owns an error. */
export function fieldClass(invalid: boolean, extra = ''): string {
  return `field${invalid ? ' field-invalid' : ''}${extra ? ` ${extra}` : ''}`;
}
