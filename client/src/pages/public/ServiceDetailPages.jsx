import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

function ServiceHeader({ badge, title, description, ctaTo, ctaLabel }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-gradient-to-r from-teal-50/70 to-blue-50/50 p-8">
      <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-teal-700 border border-teal-200">
        {badge}
      </span>
      <h1 className="mt-4 text-3xl font-bold text-slate-900">{title}</h1>
      <p className="mt-3 max-w-3xl text-base text-slate-600">{description}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link to={ctaTo} className="btn-primary">
          {ctaLabel} <ArrowRight className="h-4 w-4" />
        </Link>
        <Link to="/contact" className="btn-secondary">
          Enquire With Our Team
        </Link>
      </div>
    </div>
  );
}

export function OnlineConsultationPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <ServiceHeader
        badge="Telemedicine"
        title="Online Doctor Consultation"
        description="Connect remotely with qualified doctors through secure WebRTC video, audio, and real-time clinical chat, complete with downloadable digital prescriptions."
        ctaTo="/patient/book-appointment"
        ctaLabel="Book Online Consultation"
      />
      <div className="grid gap-6 md:grid-cols-3">
        {[
          { title: 'Video & Audio Calls', text: 'Browser-based encrypted peer-to-peer consultation rooms accessible only to the assigned doctor and patient.' },
          { title: 'Digital E-Prescriptions', text: 'Receive structured prescriptions with dosage, frequency, duration, and downloadable PDF copies.' },
          { title: 'Rural & Urban Reach', text: 'Consult specialists without travelling long distances—ideal for families and follow-up guidance.' },
        ].map((item) => (
          <div key={item.title} className="card-surface p-6">
            <CheckCircle2 className="h-5 w-5 text-teal-600" />
            <h2 className="mt-3 text-lg font-semibold text-slate-900">{item.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{item.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DiagnosticLabPage() {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/diagnostics')
      .then((res) => setTests(res.data?.tests || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <ServiceHeader
        badge="Diagnostics"
        title="Diagnostic Lab Services"
        description="Reliable laboratory testing workflows covering routine blood panels, thyroid, diabetes, liver, kidney, and lipid profiles with secure digital report access."
        ctaTo="/patient/diagnostics"
        ctaLabel="Book Diagnostic Test"
      />
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {tests.map((test) => (
            <div key={test._id} className="card-surface p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-teal-700">{test.category}</span>
                  {test.isDemoData && <span className="badge-demo">Demo Price</span>}
                </div>
                <h3 className="mt-2 text-base font-semibold text-slate-900">{test.name}</h3>
                <p className="mt-1 text-sm text-slate-600">{test.description}</p>
                {test.preparationInstructions && (
                  <p className="mt-2 text-xs text-slate-500">Prep: {test.preparationInstructions}</p>
                )}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-base font-bold text-slate-900">₹{test.price}</span>
                <Link to="/patient/diagnostics" className="text-sm font-semibold text-teal-700 hover:underline">
                  Book Now →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function EquipmentSalesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/equipment?mode=sale')
      .then((res) => setItems(res.data?.equipment || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <ServiceHeader
        badge="Medical Equipment"
        title="Medical Equipment Sales"
        description="Patient monitoring devices, respiratory care units, mobility aids, and home diagnostic tools available for purchase."
        ctaTo="/patient/equipment"
        ctaLabel="Browse Equipment Store"
      />
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((eq) => (
            <div key={eq._id} className="card-surface p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-blue-700">{eq.category}</span>
                  {eq.isDemoData && <span className="badge-demo">Demo Stock/Price</span>}
                </div>
                <h3 className="mt-2 text-base font-semibold text-slate-900">{eq.name}</h3>
                <p className="mt-1 text-sm text-slate-600">{eq.description}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-base font-bold text-slate-900">₹{eq.purchasePrice}</span>
                <Link to="/patient/equipment" className="text-sm font-semibold text-teal-700 hover:underline">
                  Order →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function EquipmentRentalPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/equipment?mode=rental')
      .then((res) => setItems(res.data?.equipment || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <ServiceHeader
        badge="Equipment Rental"
        title="Medical Equipment Rental"
        description="Flexible daily, weekly, and monthly medical equipment rentals for post-operative recovery, oxygen support, and home patient care."
        ctaTo="/patient/equipment"
        ctaLabel="Request Equipment Rental"
      />
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((eq) => (
            <div key={eq._id} className="card-surface p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-teal-700">{eq.condition || 'Sanitized'}</span>
                  {eq.isDemoData && <span className="badge-demo">Demo Rates</span>}
                </div>
                <h3 className="mt-2 text-base font-semibold text-slate-900">{eq.name}</h3>
                <p className="mt-1 text-sm text-slate-600">{eq.description}</p>
              </div>
              <div className="mt-4 space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-600">
                <div className="flex justify-between"><span>Daily</span><strong>₹{eq.dailyRentalPrice}/day</strong></div>
                <div className="flex justify-between"><span>Weekly</span><strong>₹{eq.weeklyRentalPrice}/week</strong></div>
                <div className="flex justify-between"><span>Monthly</span><strong>₹{eq.monthlyRentalPrice}/month</strong></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function HomeCarePublicPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <ServiceHeader
        badge="Doorstep Care"
        title="Home Care Services"
        description="Compassionate home nursing, vital monitoring, post-surgical wound care, and elderly assistance delivered directly to your residence."
        ctaTo="/patient/home-care"
        ctaLabel="Request Home Care"
      />
      <div className="grid gap-6 md:grid-cols-3">
        {[
          { title: 'Skilled Home Nursing', text: 'Trained nurses for injections, IV monitoring, dressing changes, and post-hospital recovery.' },
          { title: 'Elder & Chronic Care', text: 'Regular vitals tracking, mobility assistance, and medication adherence support at home.' },
          { title: 'Assigned Staff Tracking', text: 'Track request confirmation, assigned home care professional, and visit status in your Patient Dashboard.' },
        ].map((item) => (
          <div key={item.title} className="card-surface p-6">
            <CheckCircle2 className="h-5 w-5 text-teal-600" />
            <h2 className="mt-3 text-lg font-semibold text-slate-900">{item.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{item.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CorporatePackagesPage() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/corporate-packages')
      .then((res) => setPackages(res.data?.packages || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <ServiceHeader
        badge="Organizational & Community Health"
        title="Corporate & Village Health Packages"
        description="Structured preventive checkups and wellness workshops for organizations alongside accessible community screening camps for rural villages."
        ctaTo="/contact"
        ctaLabel="Request Package Proposal"
      />
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {packages.map((pkg) => (
            <div key={pkg._id} className="card-surface p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700 capitalize">
                    {pkg.targetAudience}
                  </span>
                  {pkg.isDemoData && <span className="badge-demo">Demo Package</span>}
                </div>
                <h3 className="mt-3 text-lg font-semibold text-slate-900">{pkg.name}</h3>
                <p className="mt-2 text-sm text-slate-600">{pkg.description}</p>
                <ul className="mt-4 space-y-1.5">
                  {(pkg.inclusions || []).map((inc) => (
                    <li key={inc} className="flex items-center gap-2 text-xs text-slate-700">
                      <CheckCircle2 className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                      {inc}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="text-base font-bold text-slate-900">₹{pkg.pricePerPerson} / person</span>
                <Link to="/contact" className="text-sm font-semibold text-teal-700 hover:underline">
                  Enquire →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function PharmacyPublicPage() {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/medicines?limit=9')
      .then((res) => setMedicines(res.data?.medicines || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <ServiceHeader
        badge="Pharmacy Services"
        title="Pharmacy & Prescription Fulfillment"
        description="Authentic, quality-approved medications with pharmacist verification for prescription-required drugs and convenient order tracking."
        ctaTo="/patient/pharmacy"
        ctaLabel="Open Patient Pharmacy"
      />
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <ShieldAlert className="h-5 w-5 shrink-0 text-amber-600 mt-0.5" />
        <p>
          Prescription-required medicines require a valid doctor prescription upload and pharmacist verification prior to dispatch in compliance with applicable Indian regulations. Displayed sample inventory is marked as demo data.
        </p>
      </div>
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {medicines.map((med) => (
            <div key={med._id} className="card-surface p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-teal-700">{med.category}</span>
                  <div className="flex gap-1.5">
                    {med.requiresPrescription && (
                      <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-medium text-rose-700 border border-rose-200">
                        Rx Required
                      </span>
                    )}
                    {med.isDemoData && <span className="badge-demo">Demo</span>}
                  </div>
                </div>
                <h3 className="mt-2 text-base font-semibold text-slate-900">
                  {med.name} <span className="text-xs font-normal text-slate-500">{med.strength}</span>
                </h3>
                <p className="text-xs text-slate-500">{med.brand} • {med.composition}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-base font-bold text-slate-900">₹{med.price}</span>
                <Link to="/patient/pharmacy" className="text-sm font-semibold text-teal-700 hover:underline">
                  Order in Portal →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

