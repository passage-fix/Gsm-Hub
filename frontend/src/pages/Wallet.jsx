import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { topupForm } from '../lib/schemas.js';
import { formatPrice, formatDate } from '../lib/format.js';
import { useWallet, useMyTopups, useCreateTopup } from '../hooks/useCommerce.js';
import FormField from '../components/FormField.jsx';
import StateMessage from '../components/StateMessage.jsx';

const KIND_LABEL = { topup: 'Top-up', order: 'Purchase', refund: 'Refund' };
const STATUS_LABEL = { pending: 'Waiting for approval', approved: 'Approved', rejected: 'Rejected' };

function TopupForm() {
  const create = useCreateTopup();
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(topupForm),
    defaultValues: { amount: 10, reference: '' },
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit(async (values) => {
        await create.mutateAsync({ amount_cents: Math.round(values.amount * 100), reference: values.reference || undefined });
        reset({ amount: 10, reference: '' });
      })}
      className="flex flex-col gap-4"
    >
      <FormField label="Amount (USD)" type="number" step="0.01" min="5" error={errors.amount?.message} {...register('amount')} />
      <FormField
        label="Payment reference (optional)"
        hint="The reference you used when you paid, so we can match it quickly."
        error={errors.reference?.message}
        {...register('reference')}
      />
      {create.isError && <StateMessage tone="error">{create.error.message}</StateMessage>}
      {create.isSuccess && <StateMessage>Request sent. Your balance updates once it is approved.</StateMessage>}
      <button type="submit" disabled={create.isPending} className="w-full rounded-md bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-50 sm:w-auto">
        {create.isPending ? 'Sending…' : 'Request top-up'}
      </button>
    </form>
  );
}

export default function Wallet() {
  const wallet = useWallet();
  const topups = useMyTopups();

  return (
    <section className="grid gap-8 md:grid-cols-2">
      <div>
        <h1 className="text-2xl font-bold">Wallet</h1>
        <div className="mt-6 rounded-xl bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-600">Available balance</p>
          <p className="mt-1 text-3xl font-bold text-teal-700">
            {wallet.data ? formatPrice(wallet.data.balance_cents) : '…'}
          </p>
        </div>

        <h2 className="mt-8 text-lg font-semibold">Add funds</h2>
        <div className="mt-3 rounded-xl bg-white p-6 shadow-sm">
          <TopupForm />
        </div>

        <h2 className="mt-8 text-lg font-semibold">Your top-up requests</h2>
        <div className="mt-3 flex flex-col gap-2">
          {topups.data?.length === 0 && <StateMessage>No top-up requests yet.</StateMessage>}
          {topups.data?.map((t) => (
            <div key={t.id} className="flex items-center justify-between rounded-lg bg-white p-4 text-sm shadow-sm">
              <div>
                <p className="font-medium">{formatPrice(t.amount_cents)}</p>
                <p className="text-xs text-slate-500">{formatDate(t.created_at)}</p>
              </div>
              <span className="rounded-full bg-cyan-50 px-2 py-0.5 text-xs text-teal-800">{STATUS_LABEL[t.status]}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold">Recent activity</h2>
        <div className="mt-3 flex flex-col gap-2">
          {wallet.data?.ledger.length === 0 && <StateMessage>No activity yet.</StateMessage>}
          {wallet.data?.ledger.map((l) => (
            <div key={l.id} className="flex items-center justify-between rounded-lg bg-white p-4 text-sm shadow-sm">
              <div>
                <p className="font-medium">{KIND_LABEL[l.kind]}</p>
                <p className="text-xs text-slate-500">{formatDate(l.created_at)}{l.reference ? ` · ${l.reference}` : ''}</p>
              </div>
              <span className={l.amount_cents < 0 ? 'text-red-600' : 'text-teal-700'}>
                {l.amount_cents < 0 ? '-' : '+'}{formatPrice(Math.abs(l.amount_cents))}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
