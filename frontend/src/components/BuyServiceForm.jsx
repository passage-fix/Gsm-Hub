import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { buyServiceForm } from '../lib/schemas.js';
import { usePlaceOrder } from '../hooks/useCommerce.js';
import FormField from './FormField.jsx';
import StateMessage from './StateMessage.jsx';

// Shown under a service. The customer must confirm they own the device or are authorised
// to unlock it. The server checks the IMEI again, so this is not the only check.
export default function BuyServiceForm({ service, onDone }) {
  const order = usePlaceOrder();
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(buyServiceForm),
    defaultValues: { imei: '', owner_confirmed: false },
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit(async (values) => {
        await order.mutateAsync({
          item_type: 'service',
          item_id: service.id,
          imei: values.imei,
          owner_confirmed: values.owner_confirmed,
        });
        onDone?.();
      })}
      className="mt-4 flex flex-col gap-3 border-t border-slate-200 pt-4"
    >
      <FormField label="IMEI (15 digits)" inputMode="numeric" maxLength={15} error={errors.imei?.message} {...register('imei')} />
      <label className="flex items-start gap-2 text-sm text-slate-700">
        <input type="checkbox" className="mt-1" {...register('owner_confirmed')} />
        <span>I confirm this phone is mine, or I am authorised to unlock it.</span>
      </label>
      {errors.owner_confirmed && <p className="text-xs text-red-600">{errors.owner_confirmed.message}</p>}

      {order.isError && <StateMessage tone="error">{order.error.message}</StateMessage>}
      {order.isSuccess && <StateMessage>Order placed. Track it under My orders.</StateMessage>}

      <button type="submit" disabled={order.isPending} className="rounded-md bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-50">
        {order.isPending ? 'Placing order…' : `Pay ${(service.price_cents / 100).toFixed(2)} from wallet`}
      </button>
    </form>
  );
}
