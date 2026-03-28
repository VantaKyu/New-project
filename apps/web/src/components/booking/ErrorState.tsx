import Link from 'next/link';
import { Card } from '@/components/ui/Card';

type ErrorStateProps = {
  title: string;
  description: string;
};

export function ErrorState({ title, description }: ErrorStateProps) {
  return (
    <Card className="space-y-4 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-xl text-danger">
        !
      </div>
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold text-text">{title}</h2>
        <p className="mx-auto max-w-xl text-sm leading-6 text-muted">{description}</p>
      </div>
      <Link href="/book/harbor-family-clinic" className="text-sm font-semibold text-accent-strong hover:underline">
        Open demo booking page
      </Link>
    </Card>
  );
}
