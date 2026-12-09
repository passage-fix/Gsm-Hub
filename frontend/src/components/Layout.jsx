import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useMe, useLogout } from '../hooks/useAuth.js';

const linkClass = ({ isActive }) =>
  `rounded-md px-3 py-2 text-sm font-medium ${
    isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'
  }`;

export default function Layout() {
  const { data: user } = useMe();
  const logout = useLogout();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout.mutateAsync().catch(() => {});
    navigate('/');
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3" aria-label="Main">
          <Link to="/" className="mr-4 text-lg font-bold text-slate-900">GSM Hub</Link>
          <NavLink to="/services" className={linkClass}>Services</NavLink>
          <NavLink to="/inventory" className={linkClass}>Digital inventory</NavLink>
          <NavLink to="/imei" className={linkClass}>IMEI service</NavLink>
          {user?.role === 'admin' && <NavLink to="/admin" className={linkClass}>Admin</NavLink>}

          <div className="ml-auto flex items-center gap-2">
            {user ? (
              <>
                <span className="text-sm text-slate-600">Hi, {user.name}</span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-md border border-slate-300 px-3 py-2 text-sm hover:bg-slate-100"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={linkClass}>Log in</NavLink>
                <NavLink to="/register" className={linkClass}>Register</NavLink>
              </>
            )}
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
