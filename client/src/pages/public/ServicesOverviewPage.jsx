import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { CORE_SERVICES } from '../../data/organizationData';

export default function ServicesOverviewPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">Services Catalog</span>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">All Healthcare Services</h1>
        <p className="mt-3 text-base text-slate-600">
          Every core medical, diagnostic, pharmacy, home care, and equipment solution provided by New Tech Solutions India Limited.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {CORE_SERVICES.map((svc) => (
          <div key={svc.slug} className="card-surface flex flex-col justify-between p-6">
            <div>
              <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700">
                {svc.category}
              </span>
              <h2 className="mt-4 text-xl font-semibold text-slate-900">{svc.title}</h2>
              <p className="mt-2 text-sm text-slate-600">{svc.shortDesc}</p>
              <ul className="mt-4 space-y-2">
                {svc.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-2 text-xs text-slate-700">
                    <CheckCircle2 className="h-4 w-4 text-teal-600 shrink-0" />
                    {h}
                  </li>
                ))}
              </ul>
            </div>
            <Link to={svc.path} className="btn-primary mt-6 w-full">
              Explore {svc.category} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

