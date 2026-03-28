import Image from 'next/image';
import Link from 'next/link';
import { ClinicPublicProfile } from '@/lib/types';

type BookingHeaderProps = {
  clinic: ClinicPublicProfile;
};

export function BookingHeader({ clinic }: BookingHeaderProps) {
  return (
    <header className="border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 shadow-sm">
            <Image
              src="/logo-placeholder.svg"
              alt=""
              width={32}
              height={32}
              className="h-8 w-8"
            />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-slate-500">Public appointment booking</p>
            <h1 className="truncate text-base font-semibold text-slate-900 sm:text-lg">{clinic.name}</h1>
          </div>
        </div>
        <Link
          href={`mailto:${clinic.supportEmail}`}
          className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-accent-strong transition-colors duration-200 hover:bg-slate-100"
        >
          Contact support
        </Link>
      </div>
    </header>
  );
}
