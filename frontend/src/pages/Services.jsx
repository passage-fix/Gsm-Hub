import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useServices } from '../hooks/useCatalog.js';
import { useMe } from '../hooks/useAuth.js';
import { formatPrice } from '../lib/format.js';
import StateMessage from '../components/StateMessage.jsx';
import BuyServiceForm from '../components/BuyServiceForm.jsx';

export default function Services() {
  const { data, isPending, isError, error } = useServices();
  const { data: user } = useMe();
  const [openId, setOpenId] = useState(null);

  return (
    <section>
      <h1 className="text-2xl font-bold">Services</h1>

      <div className="mt-6">
        {isPending && <StateMessage>Loading services…</StateMessage>}
        {isError && <StateMessage tone="error">Could not load services: {error.message}</StateMessage>}
        {data && data.length === 0 && <StateMessage>No services are available right now.</StateMessage>}

        {data && data.length > 0 && (
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {data.map((s) => (
              <li key={s.id} className="rounded-xl bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <h2 className="font-semibold">{s.name}</h2>
                  <span className="whitespace-nowrap font-medium">{formatPrice(s.price_cents)}</span>
                </div>
                <p className="mt-2 text-sm text-slate-600">{s.description}</p>

                {user ? (
                  openId === s.id ? (
                    <BuyServiceForm service={s} onDone={() => setOpenId(null)} />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setOpenId(s.id)}
                      className="mt-4 rounded-md bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
                    >
                      Order
                    </button>
                  )
                ) : (
                  <p className="mt-4 text-sm text-slate-600">
                    <Link to="/account" className="font-medium text-teal-700 underline">Log in</Link> to order.
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
