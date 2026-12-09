import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginForm } from '../lib/schemas.js';
import { useLogin } from '../hooks/useAuth.js';
import FormField from '../components/FormField.jsx';
import StateMessage from '../components/StateMessage.jsx';

// The login form on its own. The /account page shows it in a tab.
export function LoginForm({ onSuccess }) {
  const login = useLogin();
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(loginForm),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values) => {
    await login.mutateAsync(values);
    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 flex flex-col gap-4">
      <FormField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
      <FormField label="Password" type="password" autoComplete="current-password" error={errors.password?.message} {...register('password')} />

      {login.isError && <StateMessage tone="error">{login.error.message}</StateMessage>}

      <button
        type="submit"
        disabled={login.isPending}
        className="w-full rounded-md bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-50"
      >
        {login.isPending ? 'Logging in…' : 'Log in'}
      </button>
    </form>
  );
}
