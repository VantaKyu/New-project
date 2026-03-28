import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

type EmptyStateProps = {
  title: string;
  description: string;
  supportHref?: string;
  supportLabel?: string;
};

export function EmptyState({ title, description, supportHref, supportLabel }: EmptyStateProps) {
  return (
    <Card className="space-y-4 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent-soft text-xl text-accent-strong">
        i
      </div>
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold text-text">{title}</h2>
        <p className="mx-auto max-w-xl text-sm leading-6 text-muted">{description}</p>
      </div>
      {supportHref && supportLabel ? (
        <div className="flex justify-center">
          <Link href={supportHref}>
            <Button>{supportLabel}</Button>
          </Link>
        </div>
      ) : null}
    </Card>
  );
}
