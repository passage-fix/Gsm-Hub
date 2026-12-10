import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useMe, useLogout } from '../hooks/useAuth.js';

const linkClass = ({ isActive }) =>
  `block rounded-md px-3 py-2 text-sm font-medium ${
    isActive ? 'bg-teal-600 text-white' : 'text-slate-700 hover:bg-teal-50'
  }`;

export default function Layout() {
  const { data: user } = useMe();
  const logout = useLogout();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleLogout() {
    await logout.mutateAsync().catch(() => {});
    setMenuOpen(false);
    navigate('/');
  }

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="min-h-screen bg-neutral-100 text-slate-900">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded focus:bg-white focus:px-3 focus:py-2">
        Skip to content
      </a>

      <header className="sticky top-0 z-20 border-b border-neutral-300 bg-neutral-200">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8" aria-label="Main">
          <Link to="/" onClick={closeMenu} className="text-lg font-bold text-slate-900">GSM Hub</Link>

          {/* Phones: a button that opens the menu. Larger screens show the links directly. */}
          <button
            type="button"
            className="rounded-md border border-slate-300 px-3 py-2 text-sm md:hidden"
            aria-expanded={menuOpen}
            aria-controls="main-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? 'Close' : 'Menu'}
          </button>

          <div
            id="main-menu"
            className={`${menuOpen ? 'block' : 'hidden'} absolute left-0 right-0 top-full border-b border-slate-200 bg-white px-4 py-3 shadow-sm md:static md:flex md:items-center md:gap-2 md:border-0 md:bg-transparent md:p-0 md:shadow-none`}
          >
            <div className="flex flex-col gap-1 md:flex-row md:items-center md:gap-2">
              <NavLink to="/services" onClick={closeMenu} className={linkClass}>Services</NavLink>
              <NavLink to="/inventory" onClick={closeMenu} className={linkClass}>Digital inventory</NavLink>
              <NavLink to="/imei" onClick={closeMenu} className={linkClass}>IMEI service</NavLink>
              {user && <NavLink to="/wallet" onClick={closeMenu} className={linkClass}>Wallet</NavLink>}
              {user && <NavLink to="/orders" onClick={closeMenu} className={linkClass}>My orders</NavLink>}
              {user?.role === 'admin' && <NavLink to="/admin" onClick={closeMenu} className={linkClass}>Admin</NavLink>}
            </div>

            <div className="mt-3 flex flex-col gap-2 border-t border-slate-200 pt-3 md:ml-4 md:mt-0 md:flex-row md:items-center md:border-0 md:pt-0">
              {user ? (
                <>
                  <span className="text-sm text-slate-600">Hi, {user.name}</span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-md border border-slate-300 px-3 py-2 text-left text-sm hover:bg-teal-50 md:text-center"
                  >
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <NavLink to="/account" onClick={closeMenu} className={linkClass}>Log in / Create account</NavLink>
                </>
              )}
            </div>
          </div>
        </nav>
      </header>

      <main id="main" className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
