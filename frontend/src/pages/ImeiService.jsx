import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { imeiForm } from '../lib/schemas.js';
import { formatDate } from '../lib/format.js';
import { useCreateImeiRequest, useImeiRequests } from '../hooks/useCatalog.js';
import FormField from '../components/FormField.jsx';
import StateMessage from '../components/StateMessage.jsx';

const STATUS_LABEL = {
  pending: 'Pending',
  in_progress: 'In progress',
  completed: 'Completed',
  rejected: 'Rejected',
};

// The form is its own component so it can be tested on its own.
export function ImeiRequestForm({ onSubmit, isPending, serverError }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(imeiForm),
    defaultValues: { imei: '', device_model: '' },
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit(async (values) => {
        await onSubmit(values);
        reset();
      })}
      className="flex flex-col gap-4"
    >
      <FormField
        label="IMEI (15 digits)"
        inputMode="numeric"
        autoComplete="off"
        maxLength={15}
        hint="Dial *#06# on the phone to see the IMEI."
        error={errors.imei?.message}
        {...register('imei')}
      />
      <FormField label="Device model (optional)" error={errors.device_model?.message} {...register('device_model')} />

      {serverError && <StateMessage tone="error">{serverError}</StateMessage>}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 sm:w-auto"
      >
        {isPending ? 'Submitting…' : 'Submit IMEI request'}
      </button>
    </form>
  );
}

export default function ImeiService() {
  const create = useCreateImeiRequest();
  const list = useImeiRequests();

  return (
    <section className="grid gap-8 md:grid-cols-2 md:gap-6">
      <div>
        <h1 className="text-2xl font-bold">IMEI service</h1>
        <p className="mt-1 text-sm text-slate-600">Submit an IMEI and follow the status of your requests.</p>
        <div className="mt-6 rounded-lg border border-slate-200 bg-white p-5">
          <ImeiRequestForm
            onSubmit={(values) => create.mutateAsync(values)}
            isPending={create.isPending}
            serverError={create.isError ? create.error.message : null}
          />
        </div>
      </div>

      <div>
        <h2 className="text-xl font-semibold">Your requests</h2>
        <div className="mt-4">
          {list.isPending && <StateMessage>Loading your requests…</StateMessage>}
          {list.isError && <StateMessage tone="error">{list.error.message}</StateMessage>}
          {list.data?.length === 0 && <StateMessage>You have not submitted any requests yet.</StateMessage>}
          {list.data?.length > 0 && (
            <ul className="flex flex-col gap-3">
              {list.data.map((r) => (
                <li key={r.id} className="rounded-lg border border-slate-200 bg-white p-4 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-mono">{r.imei}</span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs">{STATUS_LABEL[r.status]}</span>
                  </div>
                  {r.device_model && <p className="mt-1 text-slate-600">{r.device_model}</p>}
                  <p className="mt-1 text-xs text-slate-500">Submitted {formatDate(r.created_at)}</p>
                  {r.admin_note && <p className="mt-2 text-slate-700">Note: {r.admin_note}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
