import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { loginForm } from '../lib/schemas.js';
import { useLogin } from '../hooks/useAuth.js';
import FormField from '../components/FormField.jsx';
import StateMessage from '../components/StateMessage.jsx';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useLogin();
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(loginForm),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values) => {
    await login.mutateAsync(values);
    // Send the user back to the page they wanted, or to the home page.
    navigate(location.state?.from ?? '/', { replace: true });
  };

  return (
    <section className="mx-auto max-w-md">
      <h1 className="text-2xl font-bold">Log in</h1>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 flex flex-col gap-4">
        <FormField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <FormField label="Password" type="password" autoComplete="current-password" error={errors.password?.message} {...register('password')} />

        {login.isError && <StateMessage tone="error">{login.error.message}</StateMessage>}

        <button
          type="submit"
          disabled={login.isPending}
          className="w-full rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 sm:w-auto"
        >
          {login.isPending ? 'Logging in…' : 'Log in'}
        </button>
      </form>

      <p className="mt-4 text-sm text-slate-600">
        No account? <Link to="/register" className="underline">Register</Link>
      </p>
    </section>
  );
}
