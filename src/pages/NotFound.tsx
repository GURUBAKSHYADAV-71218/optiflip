import { Link } from 'react-router-dom';
import Icon from '../components/ui/Icon';
import { NAV_ITEMS } from '../data/nav';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl py-10 text-center">
      <p className="eyebrow">Error 404</p>
      <h1 className="mt-2 text-4xl text-brand">This page is out of sight</h1>
      <p className="mt-3 text-lg text-muted">That address does not match anything in OptiFlip. It may have moved, or the link may have a typo.</p>
      <Link to="/" className="btn-primary mt-6">
        <Icon name="home" size={18} />
        Back to the home page
      </Link>
      <h2 className="mt-12 text-xl text-brand">Or jump to a tool</h2>
      <ul className="mt-4 grid gap-2 text-left sm:grid-cols-2">
        {NAV_ITEMS.filter((item) => item.path !== '/').slice(0, 8).map((item) => (
          <li key={item.path}>
            <Link to={item.path} className="card flex min-h-12 items-center gap-3 px-4 text-sm font-semibold text-brand hover:bg-sage">
              <Icon name={item.icon} size={18} />
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
