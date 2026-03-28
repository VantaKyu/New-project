import { ReactNode } from 'react';
import { BookingFooter } from '@/components/booking/BookingFooter';
import { BookingHeader } from '@/components/booking/BookingHeader';
import { ClinicPublicProfile } from '@/lib/types';

type BookingShellProps = {
  clinic: ClinicPublicProfile;
  children: ReactNode;
};

export function BookingShell({ clinic, children }: BookingShellProps) {
  return (
    <div className="min-h-screen bg-bg text-text">
      <BookingHeader clinic={clinic} />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-10 lg:gap-10 lg:px-8 lg:py-12">
        {children}
      </main>
      <BookingFooter clinic={clinic} />
    </div>
  );
}
