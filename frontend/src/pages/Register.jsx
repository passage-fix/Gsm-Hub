import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { registerForm } from '../lib/schemas.js';
import { useRegister } from '../hooks/useAuth.js';
import FormField from '../components/FormField.jsx';
import StateMessage from '../components/StateMessage.jsx';

export default function Register() {
  const navigate = useNavigate();
  const registerUser = useRegister();
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(registerForm),
    defaultValues: { name: '', email: '', password: '' },
  });

  const onSubmit = async (values) => {
    await registerUser.mutateAsync(values);
    navigate('/', { replace: true });
  };

  return (
    <section className="mx-auto max-w-md">
      <h1 className="text-2xl font-bold">Create an account</h1>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 flex flex-col gap-4">
        <FormField label="Full name" autoComplete="name" error={errors.name?.message} {...register('name')} />
        <FormField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <FormField
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters."
          error={errors.password?.message}
          {...register('password')}
        />

        {registerUser.isError && <StateMessage tone="error">{registerUser.error.message}</StateMessage>}

        <button
          type="submit"
          disabled={registerUser.isPending}
          className="w-full rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 sm:w-auto"
        >
          {registerUser.isPending ? 'Creating account…' : 'Register'}
        </button>
      </form>

      <p className="mt-4 text-sm text-slate-600">
        Already registered? <Link to="/login" className="underline">Log in</Link>
      </p>
    </section>
  );
}
