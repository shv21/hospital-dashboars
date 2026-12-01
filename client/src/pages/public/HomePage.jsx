import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  FlaskConical,
  HeartHandshake,
  Home,
  Mail,
  MapPin,
  Phone,
  Pill,
  ShieldCheck,
  Stethoscope,
  Video,
  Building2,
  Clock,
  Activity,
} from 'lucide-react';
import {
  CORE_SERVICES,
  ORGANIZATION,
  SAMPLE_TESTIMONIALS,
  WHY_CHOOSE_US,
} from '../../data/organizationData';
import api from '../../services/api';

const SERVICE_ICONS = {
  'online-consultation': Video,
  'diagnostic-lab': FlaskConical,
  'equipment-sales': Activity,
  'equipment-rental': HeartHandshake,
  'home-care': Home,
  'corporate-packages': Building2,
  pharmacy: Pill,
};

export default function HomePage() {
  const [doctors, setDoctors] = useState([]);
  const [diagnostics, setDiagnostics] = useState([]);
  const [packages, setPackages] = useState([]);

  useEffect(() => {
    api
      .get('/doctors?limit=3')
      .then((res) => setDoctors(res.data?.doctors || []))
      .catch(() => {});
    api
      .get('/diagnostics?limit=4')
      .then((res) => setDiagnostics(res.data?.tests || []))
      .catch(() => {});
    api
      .get('/corporate-packages?limit=3')
      .then((res) => setPackages(res.data?.packages || []))
      .catch(() => {});
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-teal-50/70 via-white to-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-semibold text-teal-800">
              <ShieldCheck className="h-3.5 w-3.5" />
              {ORGANIZATION.name}
            </span>
            <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:leading-[1.15]">
              Accessible, Integrated Healthcare for Urban & Rural India
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Consult qualified doctors online, schedule diagnostic lab tests, order verified medicines, rent or buy medical equipment, and arrange compassionate home care from one unified platform.
            </p>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link to="/patient/book-appointment" className="btn-primary px-6 py-3 text-base">
                <CalendarCheck className="h-5 w-5" />
                Book Appointment
              </Link>
              <Link to="/services/online-consultation" className="btn-blue px-6 py-3 text-base">
                <Video className="h-5 w-5" />
                Consult a Doctor
              </Link>
              <Link to="/services" className="btn-secondary px-5 py-3 text-base">
                Explore Services
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-4 border-t border-slate-200 pt-6 sm:grid-cols-3 text-sm">
              <div>
                <div className="font-semibold text-slate-900">Operating Hours</div>
                <div className="text-slate-600">{ORGANIZATION.hours}</div>
              </div>
              <div>
                <div className="font-semibold text-slate-900">Helpline</div>
                <div className="text-teal-700 font-medium">{ORGANIZATION.phone}</div>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <div className="font-semibold text-slate-900">Headquarters</div>
                <div className="text-slate-600">Dantewada, Chhattisgarh</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="card-surface p-6 sm:p-8 bg-white">
              <h2 className="text-base font-semibold text-slate-900">Unified Care Ecosystem</h2>
              <p className="mt-1 text-sm text-slate-500">
                Direct digital pathways to verified clinical and home-health services.
              </p>
              <div className="mt-5 space-y-3">
                {[
                  { label: 'Video & Audio Teleconsultation', to: '/services/online-consultation', icon: Video },
                  { label: 'Diagnostic Lab & Home Sample Support', to: '/services/diagnostic-lab', icon: FlaskConical },
                  { label: 'Medical Equipment Sales & Rentals', to: '/services/equipment-rental', icon: Activity },
                  { label: 'Home Nursing & Recovery Care', to: '/services/home-care', icon: Home },
                  { label: 'Pharmacy & Prescription Fulfillment', to: '/services/pharmacy', icon: Pill },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-800 transition hover:border-teal-300 hover:bg-teal-50/40"
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="h-4 w-4 text-teal-600" />
                        {item.label}
                      </span>
                      <ArrowRight className="h-4 w-4 text-slate-400" />
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Healthcare Services Grid */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Our Healthcare Services</h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
              Comprehensive medical, diagnostic, pharmacy, and equipment services structured for both families and organizations.
            </p>
          </div>
          <Link to="/services" className="text-sm font-semibold text-teal-700 hover:underline inline-flex items-center gap-1">
            View all services <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {CORE_SERVICES.map((svc) => {
            const Icon = SERVICE_ICONS[svc.slug] || Stethoscope;
            return (
              <Link
                key={svc.slug}
                to={svc.path}
                className="card-surface group flex flex-col justify-between p-6 transition hover:border-teal-300 hover:shadow-elevated"
              >
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700 group-hover:bg-teal-600 group-hover:text-white transition">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-slate-900">{svc.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{svc.shortDesc}</p>
                </div>
                <div className="mt-5 flex items-center gap-1 text-sm font-medium text-teal-700">
                  Learn more <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* About & Why Choose Us */}
      <section className="border-y border-slate-200 bg-slate-50 py-16">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">About The Organization</span>
            <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
              Connecting Communities with Trusted Care
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              {ORGANIZATION.mission}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Headquartered in Dantewada, Chhattisgarh, New Tech Solutions India Limited combines telemedicine, diagnostic laboratories, pharmacy support, and home medical equipment to remove distance and affordability barriers.
            </p>
            <Link to="/about" className="btn-secondary mt-6">
              Read Our Story
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {WHY_CHOOSE_US.map((item) => (
              <div key={item.title} className="card-surface p-5">
                <CheckCircle2 className="h-5 w-5 text-teal-600" />
                <h3 className="mt-3 text-base font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Doctors */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Our Medical Professionals</h2>
            <p className="mt-2 text-sm text-slate-600">
              Consult qualified specialists and health consultants. Demo schedules and sample fees are clearly marked until verified by admin.
            </p>
          </div>
          <Link to="/doctors" className="text-sm font-semibold text-teal-700 hover:underline inline-flex items-center gap-1">
            Browse all doctors <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {doctors.map((doc) => (
            <div key={doc._id} className="card-surface flex flex-col justify-between p-6">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-700 font-bold text-lg">
                    {doc.fullName?.split(' ').slice(0, 2).map((w) => w[0]).join('') || 'DR'}
                  </div>
                  {doc.isDemoData ? (
                    <span className="badge-demo">Demo Schedule/Fee</span>
                  ) : (
                    <span className="badge-verified">Verified</span>
                  )}
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">{doc.fullName}</h3>
                <p className="text-sm font-medium text-teal-700">{doc.specialization}</p>
                <p className="mt-1 text-xs text-slate-500">{doc.qualifications}</p>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-sm">
                  <span className="text-slate-600">
                    Fee: <strong className="text-slate-900">₹{doc.consultationFee}</strong>
                  </span>
                  <span className="text-xs text-slate-500 capitalize">
                    {(doc.consultationModes || ['online']).join(' / ')}
                  </span>
                </div>
              </div>
              <Link to={`/patient/book-appointment?doctorId=${doc._id}`} className="btn-primary mt-5 w-full">
                Book Appointment
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Available Consultations, Diagnostics, Home Care & Corporate Snapshot */}
      <section className="border-t border-slate-200 bg-slate-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Diagnostic Snapshot */}
            <div className="card-surface p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900">Diagnostic Lab Services</h3>
                <Link to="/services/diagnostic-lab" className="text-xs font-semibold text-teal-700 hover:underline">
                  Explore Labs →
                </Link>
              </div>
              <p className="mt-1 text-sm text-slate-600">
                Preventive screenings and routine clinical panels with protected digital report delivery.
              </p>
              <div className="mt-4 divide-y divide-slate-100">
                {diagnostics.slice(0, 4).map((test) => (
                  <div key={test._id} className="flex items-center justify-between py-2.5 text-sm">
                    <div>
                      <span className="font-medium text-slate-800">{test.name}</span>
                      <span className="ml-2 text-xs text-slate-500">({test.category})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {test.isDemoData && <span className="badge-demo">Demo</span>}
                      <span className="font-semibold text-slate-900">₹{test.price}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Home Care & Teleconsultation */}
            <div className="card-surface p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-slate-900">Home Healthcare & Teleconsultation</h3>
                  <Link to="/services/home-care" className="text-xs font-semibold text-teal-700 hover:underline">
                    Home Care →
                  </Link>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  From 24/7 emergency online guidance and scheduled video consultations to trained home nursing visits and sanitized medical equipment rentals, our care teams coordinate seamlessly.
                </p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <Link to="/services/online-consultation" className="rounded-lg border border-slate-200 p-3.5 hover:border-teal-300">
                    <div className="text-sm font-semibold text-slate-900">Online Consultation</div>
                    <div className="mt-1 text-xs text-slate-500">Video, audio & encrypted chat</div>
                  </Link>
                  <Link to="/services/equipment-rental" className="rounded-lg border border-slate-200 p-3.5 hover:border-teal-300">
                    <div className="text-sm font-semibold text-slate-900">Equipment Rental</div>
                    <div className="mt-1 text-xs text-slate-500">Oxygen concentrators, beds & monitors</div>
                  </Link>
                </div>
              </div>
              <div className="mt-5 flex gap-3">
                <Link to="/patient/home-care" className="btn-primary flex-1">Request Home Care</Link>
                <Link to="/services/corporate-packages" className="btn-secondary flex-1">Corporate & Village Plans</Link>
              </div>
            </div>
          </div>

          {/* Corporate & Village Packages */}
          {packages.length > 0 && (
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900">Corporate & Village Health Packages</h3>
                <Link to="/services/corporate-packages" className="text-sm font-semibold text-teal-700 hover:underline">
                  View Packages →
                </Link>
              </div>
              <div className="mt-4 grid gap-5 md:grid-cols-3">
                {packages.map((pkg) => (
                  <div key={pkg._id} className="card-surface p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700 capitalize">
                        {pkg.targetAudience}
                      </span>
                      {pkg.isDemoData && <span className="badge-demo">Demo Pricing</span>}
                    </div>
                    <h4 className="mt-3 text-base font-semibold text-slate-900">{pkg.name}</h4>
                    <p className="mt-1.5 text-sm text-slate-600">{pkg.description}</p>
                    <div className="mt-4 text-sm font-bold text-teal-700">₹{pkg.pricePerPerson} / person</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900">Community & Patient Feedback</h2>
          <p className="mt-2 text-sm text-slate-500">
            Representative sample feedback aligned with our urban and rural healthcare programs (marked as sample data).
          </p>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {SAMPLE_TESTIMONIALS.map((t) => (
            <div key={t.id} className="card-surface p-6">
              <div className="flex justify-between items-center mb-3">
                <span className="badge-demo">Sample Feedback</span>
                <span className="text-xs text-slate-400">{t.location}</span>
              </div>
              <p className="text-sm italic leading-relaxed text-slate-700">“{t.quote}”</p>
              <div className="mt-4 text-sm font-semibold text-slate-900">{t.name}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Contact Strip */}
      <section className="border-t border-slate-200 bg-teal-700 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-12 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div>
            <h2 className="text-2xl font-bold">Need Assistance Booking Care?</h2>
            <div className="mt-3 flex flex-wrap gap-5 text-sm text-teal-100">
              <span className="flex items-center gap-1.5"><Phone className="h-4 w-4" /> {ORGANIZATION.phone}</span>
              <span className="flex items-center gap-1.5"><Mail className="h-4 w-4" /> {ORGANIZATION.email}</span>
              <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> {ORGANIZATION.hours}</span>
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-xs text-teal-100">
              <MapPin className="h-4 w-4 shrink-0" /> {ORGANIZATION.address}
            </p>
          </div>
          <Link to="/contact" className="rounded-lg bg-white px-6 py-3 text-sm font-semibold text-teal-800 shadow hover:bg-teal-50">
            Contact Us Today
          </Link>
        </div>
      </section>
    </div>
  );
}

