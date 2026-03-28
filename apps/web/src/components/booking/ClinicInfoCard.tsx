import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { ClinicPublicProfile } from '@/lib/types';

type ClinicInfoCardProps = {
  clinic: ClinicPublicProfile;
};

export function ClinicInfoCard({ clinic }: ClinicInfoCardProps) {
  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2">
          <Badge>Book without an account</Badge>
          <h2 className="text-xl font-semibold text-text">{clinic.name}</h2>
          <p className="max-w-2xl text-sm leading-6 text-muted">{clinic.shortDescription}</p>
        </div>
      </div>
      <div className="grid gap-3 text-sm sm:grid-cols-2">
        <div className="rounded-2xl bg-slate-50 p-4">
          <p className="font-semibold text-text">Clinic hours</p>
          <p className="mt-1 text-muted">{clinic.hoursLabel}</p>
        </div>
        <div className="rounded-2xl bg-slate-50 p-4">
          <p className="font-semibold text-text">Days open</p>
          <p className="mt-1 text-muted">{clinic.openDaysLabel}</p>
        </div>
        <div className="rounded-2xl bg-slate-50 p-4">
          <p className="font-semibold text-text">Visit duration</p>
          <p className="mt-1 text-muted">{clinic.consultationDurationLabel}</p>
        </div>
        <div className="rounded-2xl bg-slate-50 p-4">
          <p className="font-semibold text-text">Need assistance?</p>
          <p className="mt-1 text-muted">{clinic.supportPhone}</p>
        </div>
      </div>
    </Card>
  );
}
