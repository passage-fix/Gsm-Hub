import { useState } from 'react';
import { useAdminTopups, useDecideTopup, useAdminOrders, useUpdateOrder } from '../hooks/useCommerce.js';
import { formatPrice, formatDate } from '../lib/format.js';
import StateMessage from './StateMessage.jsx';

export function TopupsPanel() {
  const list = useAdminTopups();
  const decide = useDecideTopup();

  return (
    <div>
      <h2 className="text-xl font-semibold">Top-up requests</h2>
      <p className="mt-1 text-sm text-slate-600">Check the bank transfer before approving. Approving adds the amount to the customer's wallet.</p>
      <div className="mt-4 flex flex-col gap-3">
        {list.isPending && <StateMessage>Loading…</StateMessage>}
        {list.data?.length === 0 && <StateMessage>No top-up requests.</StateMessage>}
        {decide.isError && <StateMessage tone="error">{decide.error.message}</StateMessage>}
        {list.data?.map((t) => (
          <div key={t.id} className="rounded-xl bg-white p-4 text-sm shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-medium">{t.user_name} · {formatPrice(t.amount_cents)}</p>
                <p className="text-xs text-slate-500">{t.user_email} · {formatDate(t.created_at)}{t.reference ? ` · ref: ${t.reference}` : ''}</p>
              </div>
              {t.status === 'pending' ? (
                <div className="flex gap-2">
                  <button type="button" disabled={decide.isPending} onClick={() => decide.mutate({ id: t.id, status: 'approved' })} className="rounded-md bg-teal-600 px-3 py-1.5 text-white hover:bg-teal-700 disabled:opacity-50">Approve</button>
                  <button type="button" disabled={decide.isPending} onClick={() => decide.mutate({ id: t.id, status: 'rejected' })} className="rounded-md border border-slate-300 px-3 py-1.5 hover:bg-neutral-100 disabled:opacity-50">Reject</button>
                </div>
              ) : (
                <span className="rounded-full bg-cyan-50 px-2 py-0.5 text-xs text-teal-800">{t.status}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const NEXT_STATUSES = ['processing', 'delivered', 'failed', 'cancelled'];

function OrderRow({ order }) {
  const update = useUpdateOrder();
  const [status, setStatus] = useState('processing');
  const [note, setNote] = useState('');
  const final = ['delivered', 'failed', 'cancelled'].includes(order.status);

  return (
    <div className="rounded-xl bg-white p-4 text-sm shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-medium">{order.item_title} · {formatPrice(order.amount_cents)}</p>
          <p className="text-xs text-slate-500">{order.user_name} ({order.user_email}) · {formatDate(order.created_at)}{order.imei ? ` · IMEI ${order.imei}` : ''}</p>
        </div>
        <span className="rounded-full bg-cyan-50 px-2 py-0.5 text-xs text-teal-800">{order.status}</span>
      </div>
      {!final && (
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
          <label className="sr-only" htmlFor={`st-${order.id}`}>New status</label>
          <select id={`st-${order.id}`} value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-md border border-slate-300 px-2 py-1.5">
            {NEXT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          {status === 'delivered' && (
            <input
              aria-label="Delivery note (code, credential or instructions)"
              placeholder="Delivery note: code, credential or instructions"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="flex-1 rounded-md border border-slate-300 px-2 py-1.5"
            />
          )}
          <button
            type="button"
            disabled={update.isPending}
            onClick={() => update.mutate({ id: order.id, status, delivery_note: note || undefined })}
            className="rounded-md bg-teal-600 px-3 py-1.5 text-white hover:bg-teal-700 disabled:opacity-50"
          >
            Update
          </button>
        </div>
      )}
      {update.isError && <p className="mt-2 text-xs text-red-600">{update.error.message}</p>}
      {status === 'failed' || status === 'cancelled' ? (
        <p className="mt-2 text-xs text-slate-500">Choosing {status} refunds the customer and returns any stock.</p>
      ) : null}
    </div>
  );
}

export function OrdersPanel() {
  const list = useAdminOrders();
  return (
    <div>
      <h2 className="text-xl font-semibold">Orders</h2>
      <div className="mt-4 flex flex-col gap-3">
        {list.isPending && <StateMessage>Loading…</StateMessage>}
        {list.data?.length === 0 && <StateMessage>No orders yet.</StateMessage>}
        {list.data?.map((o) => <OrderRow key={`${o.id}-${o.status}`} order={o} />)}
      </div>
    </div>
  );
}
