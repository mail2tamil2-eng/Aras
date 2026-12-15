import * as React from 'react';
import { CheckCircleIcon, InfoIcon, cn } from '@tamilarasan/aras-ui';

// TODO(aras): candidate component. An inline message box; ARAS has Toast but no inline alert yet.
export function Callout({
  title,
  children,
  intent = 'info',
  className,
}: {
  title: string;
  children: React.ReactNode;
  intent?: 'info' | 'success' | 'warning' | 'danger';
  className?: string;
}) {
  const styles = {
    info: 'border-info-border bg-info-bg text-info-fg',
    success: 'border-success-border bg-success-bg text-success-fg',
    warning: 'border-warning-border bg-warning-bg text-warning-fg',
    danger: 'border-danger-border bg-danger-bg text-danger-fg',
  }[intent];
  return (
    <div className={cn('flex gap-[var(--aras-space-sm)] rounded-card border p-[var(--aras-space-md)]', styles, className)}>
      {intent === 'success' ? (
        <CheckCircleIcon aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
      ) : (
        <InfoIcon aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
      )}
      <div className="flex flex-col gap-[var(--aras-space-2xs)]">
        <p className="text-small font-semibold">{title}</p>
        <div className="text-small">{children}</div>
      </div>
    </div>
  );
}
