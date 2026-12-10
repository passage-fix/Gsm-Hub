import { useMyOrders } from '../hooks/useCommerce.js';
import { formatPrice, formatDate } from '../lib/format.js';
import StateMessage from '../components/StateMessage.jsx';

const STATUS_LABEL = {
  pending: 'Pending',
  processing: 'Processing',
  delivered: 'Delivered',
  failed: 'Failed (refunded)',
  cancelled: 'Cancelled (refunded)',
};

export default function Orders() {
  const { data, isPending, isError, error } = useMyOrders();

  return (
    <section>
      <h1 className="text-2xl font-bold">My orders</h1>
      <div className="mt-6 flex flex-col gap-3">
        {isPending && <StateMessage>Loading orders…</StateMessage>}
        {isError && <StateMessage tone="error">{error.message}</StateMessage>}
        {data?.length === 0 && <StateMessage>You have no orders yet.</StateMessage>}

        {data?.map((o) => (
          <article key={o.id} className="rounded-xl bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold">{o.item_title}</h2>
                <p className="text-xs text-slate-500">
                  Order #{o.id} · {formatDate(o.created_at)}
                  {o.imei ? ` · IMEI ${o.imei}` : ''}
                </p>
              </div>
              <div className="text-right">
                <p className="font-medium">{formatPrice(o.amount_cents)}</p>
                <span className="mt-1 inline-block rounded-full bg-cyan-50 px-2 py-0.5 text-xs text-teal-800">{STATUS_LABEL[o.status]}</span>
              </div>
            </div>

            {o.delivery_note && (
              <div className="mt-4 rounded-lg bg-neutral-100 p-3 text-sm">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Delivery</p>
                <p className="mt-1 break-words font-mono">{o.delivery_note}</p>
              </div>
            )}

            {o.has_download && (
              <a
                href={`/api/orders/${o.id}/download`}
                className="mt-4 inline-block rounded-md bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
              >
                Download
              </a>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
