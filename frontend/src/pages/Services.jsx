import { useServices } from '../hooks/useCatalog.js';
import { formatPrice } from '../lib/format.js';
import StateMessage from '../components/StateMessage.jsx';

export default function Services() {
  const { data, isPending, isError, error } = useServices();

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
              <li key={s.id} className="rounded-lg border border-slate-200 bg-white p-5">
                <div className="flex items-start justify-between gap-4">
                  <h2 className="font-semibold">{s.name}</h2>
                  <span className="whitespace-nowrap font-medium">{formatPrice(s.price_cents)}</span>
                </div>
                <p className="mt-2 text-sm text-slate-600">{s.description}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
