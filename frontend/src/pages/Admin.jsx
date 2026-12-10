import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { inventoryForm } from '../lib/schemas.js';
import { formatDate } from '../lib/format.js';
import {
  useImeiRequests,
  useUpdateImeiRequest,
  useCreateInventoryItem,
} from '../hooks/useCatalog.js';
import FormField from '../components/FormField.jsx';
import StateMessage from '../components/StateMessage.jsx';
import { TopupsPanel, OrdersPanel } from '../components/AdminCommerce.jsx';

const STATUSES = ['pending', 'in_progress', 'completed', 'rejected'];

function ImeiRequestsPanel() {
  const list = useImeiRequests();
  const update = useUpdateImeiRequest();

  return (
    <div>
      <h2 className="text-xl font-semibold">IMEI requests</h2>
      <div className="mt-4">
        {list.isPending && <StateMessage>Loading requests…</StateMessage>}
        {list.isError && <StateMessage tone="error">{list.error.message}</StateMessage>}
        {update.isError && <StateMessage tone="error">{update.error.message}</StateMessage>}
        {list.data?.length === 0 && <StateMessage>No IMEI requests yet.</StateMessage>}

        {list.data?.length > 0 && (
          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-cyan-50">
                <tr>
                  <th className="px-3 py-2 font-medium">IMEI</th>
                  <th className="px-3 py-2 font-medium">Customer</th>
                  <th className="px-3 py-2 font-medium">Submitted</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {list.data.map((r) => (
                  <tr key={r.id}>
                    <td className="px-3 py-2 font-mono">{r.imei}</td>
                    <td className="px-3 py-2">{r.user_name}</td>
                    <td className="px-3 py-2">{formatDate(r.created_at)}</td>
                    <td className="px-3 py-2">
                      <label className="sr-only" htmlFor={`status-${r.id}`}>Status for {r.imei}</label>
                      <select
                        id={`status-${r.id}`}
                        value={r.status}
                        disabled={update.isPending}
                        onChange={(e) => update.mutate({ id: r.id, status: e.target.value })}
                        className="rounded-md border border-slate-300 px-2 py-1"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>{s.replace('_', ' ')}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function AddInventoryPanel() {
  const create = useCreateInventoryItem();
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(inventoryForm),
    defaultValues: { title: '', category: '', price: 0, stock: 0 },
  });

  return (
    <div>
      <h2 className="text-xl font-semibold">Add inventory item</h2>
      <form
        noValidate
        onSubmit={handleSubmit(async (values) => {
          // The API stores money in cents, so convert dollars to cents here.
          await create.mutateAsync({
            title: values.title,
            category: values.category,
            price_cents: Math.round(values.price * 100),
            stock: values.stock,
          });
          reset();
        })}
        className="mt-4 flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-5"
      >
        <FormField label="Title" error={errors.title?.message} {...register('title')} />
        <FormField label="Category" error={errors.category?.message} {...register('category')} />
        <FormField label="Price (USD)" type="number" step="0.01" min="0" error={errors.price?.message} {...register('price')} />
        <FormField label="Stock" type="number" min="0" error={errors.stock?.message} {...register('stock')} />

        {create.isError && <StateMessage tone="error">{create.error.message}</StateMessage>}
        {create.isSuccess && <StateMessage>Item added.</StateMessage>}

        <button
          type="submit"
          disabled={create.isPending}
          className="w-full rounded-md bg-teal-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 sm:w-auto"
        >
          {create.isPending ? 'Saving…' : 'Add item'}
        </button>
      </form>
    </div>
  );
}

export default function Admin() {
  return (
    <section className="flex flex-col gap-10">
      <h1 className="text-2xl font-bold">Admin</h1>
      <div className="grid gap-10 xl:grid-cols-2">
        <ImeiRequestsPanel />
        <AddInventoryPanel />
      </div>
      <div className="grid gap-10 xl:grid-cols-2">
        <TopupsPanel />
        <OrdersPanel />
      </div>
    </section>
  );
}
