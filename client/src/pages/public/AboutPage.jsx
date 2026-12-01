import { Building2, Eye, HeartHandshake, ShieldCheck, Target, Users } from 'lucide-react';
import { FEATURED_TEAM_FROM_SITE, ORGANIZATION, WHY_CHOOSE_US } from '../../data/organizationData';

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">About Us</span>
        <h1 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">{ORGANIZATION.name}</h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          New Tech Solutions India Limited is a healthcare provider and technology-enabled medical services organization committed to bridging the gap between urban medical expertise and rural community access across India.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="card-surface p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
            <Target className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-xl font-semibold text-slate-900">Our Mission</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{ORGANIZATION.mission}</p>
        </div>

        <div className="card-surface p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
            <Eye className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-xl font-semibold text-slate-900">Our Vision</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{ORGANIZATION.vision}</p>
        </div>
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-bold text-slate-900">Core Pillars</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_CHOOSE_US.map((item) => (
            <div key={item.title} className="card-surface p-5">
              <ShieldCheck className="h-5 w-5 text-teal-600" />
              <h3 className="mt-3 text-base font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-1.5 text-sm text-slate-600">{item.description}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-12 card-surface p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <Users className="h-6 w-6 text-teal-600" />
          <h2 className="text-xl font-bold text-slate-900">Listed Medical Professionals & Consultants</h2>
        </div>
        <p className="mt-2 text-sm text-slate-600">
          Professionals featured on {ORGANIZATION.website}:
        </p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {FEATURED_TEAM_FROM_SITE.map((person) => (
            <div key={person.name} className="rounded-xl border border-slate-200 p-4">
              <div className="text-base font-semibold text-slate-900">{person.name}</div>
              <div className="mt-1 text-sm text-teal-700 font-medium">{person.specialization}</div>
              <div className="mt-1 text-xs text-slate-500">{person.qualifications}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <div className="card-surface p-6 flex items-start gap-4">
          <Building2 className="h-6 w-6 text-blue-600 shrink-0 mt-1" />
          <div>
            <h3 className="text-base font-semibold text-slate-900">Corporate & Institutional Wellness</h3>
            <p className="mt-1 text-sm text-slate-600">
              Annual health screenings, chronic risk monitoring, and preventive wellness workshops tailored for organizations.
            </p>
          </div>
        </div>
        <div className="card-surface p-6 flex items-start gap-4">
          <HeartHandshake className="h-6 w-6 text-teal-600 shrink-0 mt-1" />
          <div>
            <h3 className="text-base font-semibold text-slate-900">Village Health Outreach</h3>
            <p className="mt-1 text-sm text-slate-600">
              Community health camps, maternal & child health awareness, and remote specialist teleconsultations for rural families.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

