import { Link } from 'react-router-dom';
import { HeartPulse, Mail, MapPin, Phone, Clock } from 'lucide-react';
import { CORE_SERVICES, ORGANIZATION } from '../../data/organizationData';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2.5 text-white">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-600">
                <HeartPulse className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold">{ORGANIZATION.name}</div>
                <div className="text-xs text-teal-400">Healthcare Management Platform</div>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              Integrating digital telemedicine, diagnostic labs, home nursing, pharmacy, and medical equipment across urban and rural India.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Healthcare Services</h4>
            <ul className="mt-3 space-y-2 text-sm">
              {CORE_SERVICES.map((svc) => (
                <li key={svc.slug}>
                  <Link to={svc.path} className="hover:text-teal-400 transition">
                    {svc.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Quick Links</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/about" className="hover:text-teal-400">About Us</Link></li>
              <li><Link to="/doctors" className="hover:text-teal-400">Our Doctors</Link></li>
              <li><Link to="/blogs" className="hover:text-teal-400">Blogs & Health Articles</Link></li>
              <li><Link to="/contact" className="hover:text-teal-400">Contact Us</Link></li>
              <li><Link to="/login" className="hover:text-teal-400">Patient / Staff Login</Link></li>
              <li><Link to="/register" className="hover:text-teal-400">Patient Registration</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Contact Information</h4>
            <ul className="mt-3 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                <span>{ORGANIZATION.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-teal-400" />
                <a href={`tel:${ORGANIZATION.phone}`} className="hover:text-white">{ORGANIZATION.phone}</a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-teal-400" />
                <a href={`mailto:${ORGANIZATION.email}`} className="hover:text-white">{ORGANIZATION.email}</a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-teal-400" />
                <span>{ORGANIZATION.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} {ORGANIZATION.name}. All rights reserved.</p>
          <p>DPDP Act Aligned Privacy & Protected Health Records</p>
        </div>
      </div>
    </footer>
  );
}

