import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { listClinics } from '@/lib/api/booking';

export default async function HomePage() {
  const clinicProfiles = await listClinics();

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
          <div className="max-w-3xl space-y-4">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-accent-strong">
              Public booking frontend
            </p>
            <h1 className="text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.5rem]">
              Choose a clinic booking page
            </h1>
            <p className="max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              This app contains the public-facing booking flow only. Clinics and their opening hours are loaded live
              from the Clinic SaaS API.
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <section className="space-y-8 lg:space-y-10">
          <div className="space-y-2">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Clinic selection</p>
            <h2 className="text-2xl font-semibold text-slate-900 sm:text-3xl">Review public booking entry points</h2>
          </div>

          {clinicProfiles.length === 0 ? (
            <Card className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-xl font-semibold text-slate-900">No clinics yet</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                The API returned no clinics. Run <code className="rounded bg-slate-100 px-1.5 py-0.5">npx prisma db seed</code>{' '}
                to create the demo clinic.
              </p>
            </Card>
          ) : null}

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {clinicProfiles.map((clinic) => {
              const isUnavailable = clinic.bookingStatus !== 'active';

              return (
                <Card
                  key={clinic.slug}
                  className={[
                    'flex h-full flex-col justify-between gap-6 rounded-2xl border p-6 transition-all duration-200',
                    isUnavailable
                      ? 'border-slate-200 bg-slate-100/90 text-slate-700'
                      : 'border-slate-200 bg-white shadow-sm hover:-translate-y-0.5 hover:shadow-md',
                  ].join(' ')}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-medium text-slate-500">
                        {isUnavailable ? 'Booking unavailable' : 'Open for booking'}
                      </p>
                      <span
                        className={[
                          'rounded-full px-3 py-1 text-xs font-semibold',
                          isUnavailable ? 'bg-slate-200 text-slate-600' : 'bg-emerald-50 text-emerald-700',
                        ].join(' ')}
                      >
                        {isUnavailable ? 'Inactive' : 'Active'}
                      </span>
                    </div>
                    <h3 className="text-xl font-semibold text-slate-900">{clinic.name}</h3>
                    <p className="text-sm leading-6 text-slate-600">{clinic.shortDescription}</p>
                  </div>
                  <div className="flex items-center justify-between gap-4 border-t border-slate-200 pt-4">
                    <div className="text-sm text-slate-500">
                      <p>{clinic.openDaysLabel}</p>
                      <p>{clinic.hoursLabel}</p>
                    </div>
                    <Link
                      href={`/book/${clinic.slug}`}
                      className="text-sm font-semibold text-accent-strong underline-offset-4 transition-colors duration-200 hover:text-accent hover:underline"
                    >
                      Open booking page
                    </Link>
                  </div>
                </Card>
              );
            })}

            <Card className="flex h-full flex-col justify-between gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <div className="space-y-3">
                <p className="text-sm font-medium text-slate-500">Error state</p>
                <h3 className="text-xl font-semibold text-slate-900">Unknown clinic slug</h3>
                <p className="text-sm leading-6 text-slate-600">
                  Opens the reusable not-found handling inside the public booking route.
                </p>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-slate-200 pt-4">
                <p className="text-sm text-slate-500">Use this to review invalid-link handling.</p>
                <Link
                  href="/book/unknown-clinic"
                  className="text-sm font-semibold text-accent-strong underline-offset-4 transition-colors duration-200 hover:text-accent hover:underline"
                >
                  Open invalid slug
                </Link>
              </div>
            </Card>
          </div>
        </section>
      </div>
    </main>
  );
}
