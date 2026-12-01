import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

export default function Breadcrumbs({ items }) {
  const location = useLocation();

  const crumbs =
    items ||
    location.pathname
      .split('/')
      .filter(Boolean)
      .map((seg, idx, arr) => ({
        label: seg.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        to: '/' + arr.slice(0, idx + 1).join('/'),
      }));

  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-xs text-slate-500">
      <Link to="/" className="flex items-center gap-1 hover:text-teal-700">
        <Home className="h-3.5 w-3.5" />
        <span>Home</span>
      </Link>
      {crumbs.map((crumb, index) => {
        const isLast = index === crumbs.length - 1;
        return (
          <span key={crumb.to || index} className="flex items-center gap-1.5">
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            {isLast || !crumb.to ? (
              <span className="font-medium text-slate-800">{crumb.label}</span>
            ) : (
              <Link to={crumb.to} className="hover:text-teal-700">
                {crumb.label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}

