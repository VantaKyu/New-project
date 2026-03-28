import Link from 'next/link';
import { ClinicPublicProfile } from '@/lib/types';

type BookingFooterProps = {
  clinic: ClinicPublicProfile;
};

export function BookingFooter({ clinic }: BookingFooterProps) {
  return (
    <footer className="border-t border-white/70 bg-white/80">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 text-sm text-muted sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div className="space-y-2">
          <p className="font-semibold text-text">{clinic.name}</p>
          <p>{clinic.address}</p>
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-text">Contact</p>
          <p>{clinic.supportPhone}</p>
          <Link href={`mailto:${clinic.supportEmail}`} className="text-accent-strong hover:underline">
            {clinic.supportEmail}
          </Link>
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-text">Need help?</p>
          <p>Call or email the clinic if you need to change your booking details.</p>
        </div>
        <div className="space-y-2">
          <p className="font-semibold text-text">Privacy</p>
          <p>Your information is collected only to process this appointment request.</p>
        </div>
      </div>
    </footer>
  );
}
