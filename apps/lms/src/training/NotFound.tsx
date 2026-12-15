import { EmptyState } from '@tamilarasan/aras-patterns';
import { Skeleton } from '@tamilarasan/aras-ui';

export function RequestNotFound({ backHref, backLabel }: { backHref: string; backLabel: string }) {
  return (
    <EmptyState
      size="lg"
      headingLevel="h2"
      title="Request not found"
      description="It may have been removed, or the link is wrong."
      primaryAction={{ label: backLabel, href: backHref }}
    />
  );
}

export function DetailSkeleton() {
  return (
    <div className="flex flex-col gap-[var(--aras-space-lg)]" aria-busy="true" aria-label="Loading request">
      <Skeleton className="h-24 rounded-card" />
      <Skeleton className="h-80 rounded-card" />
    </div>
  );
}
