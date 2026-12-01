import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChevronDown, HeartPulse, Menu, Phone, Clock, X, LayoutDashboard, LogOut } from 'lucide-react';
import { CORE_SERVICES, ORGANIZATION } from '../../data/organizationData';
import { getDashboardHome, useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition ${isActive ? 'text-teal-700' : 'text-slate-700 hover:text-teal-700'}`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      {/* Top Info Strip */}
      <div className="bg-slate-900 text-xs text-slate-200">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-teal-400" />
              <a href={`tel:${ORGANIZATION.phone}`} className="hover:text-white">
                {ORGANIZATION.phone}
              </a>
            </span>
            <span className="hidden sm:flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-teal-400" />
              {ORGANIZATION.hours}
            </span>
          </div>
          <div className="text-slate-300 truncate max-w-md">{ORGANIZATION.address}</div>
        </div>
      </div>

      {/* Main Nav */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
            <HeartPulse className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold leading-tight text-slate-900">New Tech Solutions</div>
            <div className="text-[11px] font-medium text-teal-700">India Limited • Healthcare</div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-6">
          <NavLink to="/" className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About Us
          </NavLink>
          <NavLink to="/doctors" className={navLinkClass}>
            Our Doctors
          </NavLink>

          <div
            className="relative"
            onMouseEnter={() => setServicesOpen(true)}
            onMouseLeave={() => setServicesOpen(false)}
          >
            <NavLink to="/services" className="inline-flex items-center gap-1 text-sm font-medium text-slate-700 hover:text-teal-700 py-2">
              Services
              <ChevronDown className="h-4 w-4" />
            </NavLink>
            {servicesOpen && (
              <div className="absolute left-0 top-full w-72 rounded-xl border border-slate-200 bg-white p-2 shadow-elevated">
                <Link
                  to="/services"
                  onClick={() => setServicesOpen(false)}
                  className="block rounded-lg px-3 py-2 text-xs font-semibold uppercase tracking-wide text-teal-700 hover:bg-teal-50"
                >
                  All Healthcare Services
                </Link>
                <div className="my-1 border-t border-slate-100" />
                {CORE_SERVICES.map((svc) => (
                  <Link
                    key={svc.slug}
                    to={svc.path}
                    onClick={() => setServicesOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-teal-700"
                  >
                    {svc.title}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <NavLink to="/blogs" className={navLinkClass}>
            Health Articles
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
        </nav>

        {/* Auth CTA */}
        <div className="hidden lg:flex items-center gap-3">
          {user ? (
            <>
              <Link to={getDashboardHome(user.role)} className="btn-primary py-2">
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
              <button onClick={handleLogout} className="btn-secondary py-2" title="Logout">
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary py-2">
                Login
              </Link>
              <Link to="/register" className="btn-primary py-2">
                Register
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-2">
            <Link to="/" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50">
              Home
            </Link>
            <Link to="/about" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50">
              About Us
            </Link>
            <Link to="/doctors" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50">
              Our Doctors
            </Link>
            <Link to="/services" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50">
              All Services
            </Link>
            <div className="ml-3 flex flex-col gap-1 border-l-2 border-teal-100 pl-3">
              {CORE_SERVICES.map((svc) => (
                <Link
                  key={svc.slug}
                  to={svc.path}
                  onClick={() => setMobileOpen(false)}
                  className="py-1 text-xs font-medium text-slate-600 hover:text-teal-700"
                >
                  {svc.title}
                </Link>
              ))}
            </div>
            <Link to="/blogs" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50">
              Health Articles
            </Link>
            <Link to="/contact" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50">
              Contact
            </Link>
            <div className="mt-2 flex gap-2 border-t border-slate-100 pt-3">
              {user ? (
                <Link
                  to={getDashboardHome(user.role)}
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary flex-1"
                >
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-secondary flex-1">
                    Login
                  </Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary flex-1">
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

