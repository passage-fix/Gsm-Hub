import { useInventory } from '../hooks/useCatalog.js';
import { formatPrice } from '../lib/format.js';
import StateMessage from '../components/StateMessage.jsx';

export default function Inventory() {
  const { data, isPending, isError, error } = useInventory();

  return (
    <section>
      <h1 className="text-2xl font-bold">Digital inventory</h1>
      <p className="mt-1 text-sm text-slate-600">Digital goods currently in stock.</p>

      <div className="mt-6">
        {isPending && <StateMessage>Loading inventory…</StateMessage>}
        {isError && <StateMessage tone="error">Could not load inventory: {error.message}</StateMessage>}
        {data && data.length === 0 && <StateMessage>Nothing is in stock right now.</StateMessage>}

        {data && data.length > 0 && (
          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-100 text-slate-700">
                <tr>
                  <th className="px-4 py-3 font-medium">Item</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">In stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3">{item.title}</td>
                    <td className="px-4 py-3">{item.category}</td>
                    <td className="px-4 py-3">{formatPrice(item.price_cents)}</td>
                    <td className="px-4 py-3">{item.stock > 0 ? item.stock : 'Out of stock'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
