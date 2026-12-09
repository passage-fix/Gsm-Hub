// One page for both account actions: log in, or create an account.
// Opens on "Log in" unless the link says ?mode=register.
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { LoginForm } from './Login.jsx';
import { RegisterForm } from './Register.jsx';

const tabClass = (active) =>
  `rounded-md px-4 py-2 text-sm font-medium transition-colors ${
    active ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
  }`;

export default function Account() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const mode = params.get('mode') === 'register' ? 'register' : 'login';

  // After logging in or registering, go back to the page the user came from.
  const afterAuth = () => navigate(location.state?.from ?? '/', { replace: true });

  return (
    <section className="mx-auto max-w-md">
      <div role="tablist" aria-label="Account" className="grid grid-cols-2 gap-1 rounded-lg bg-neutral-200 p-1">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'login'}
          className={tabClass(mode === 'login')}
          onClick={() => setParams({ mode: 'login' })}
        >
          Log in
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'register'}
          className={tabClass(mode === 'register')}
          onClick={() => setParams({ mode: 'register' })}
        >
          Create account
        </button>
      </div>

      <div className="mt-6 rounded-xl bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold text-slate-900">
          {mode === 'login' ? 'Welcome back' : 'Create your account'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {mode === 'login'
            ? 'Log in to submit IMEI requests and track them.'
            : 'It takes less than a minute. Your password is stored securely.'}
        </p>

        {mode === 'login' ? <LoginForm onSuccess={afterAuth} /> : <RegisterForm onSuccess={afterAuth} />}
      </div>
    </section>
  );
}
