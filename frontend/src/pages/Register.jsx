import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerForm } from '../lib/schemas.js';
import { useRegister } from '../hooks/useAuth.js';
import FormField from '../components/FormField.jsx';
import StateMessage from '../components/StateMessage.jsx';

// The account creation form on its own. The /account page shows it in a tab.
export function RegisterForm({ onSuccess }) {
  const registerUser = useRegister();
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(registerForm),
    defaultValues: { name: '', email: '', password: '' },
  });

  const onSubmit = async (values) => {
    await registerUser.mutateAsync(values);
    onSuccess();
  };

  return (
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
        className="w-full rounded-md bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-50"
      >
        {registerUser.isPending ? 'Creating account…' : 'Create account'}
      </button>
    </form>
  );
}
