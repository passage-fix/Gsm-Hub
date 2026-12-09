import { useInventory } from '../hooks/useCatalog.js';
import { formatPrice } from '../lib/format.js';
import StateMessage from '../components/StateMessage.jsx';

function stockLabel(stock) {
  return stock > 0 ? `${stock} in stock` : 'Out of stock';
}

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
          <>
            {/* Phones and small tablets: one card per item, so nothing needs sideways scrolling */}
            <ul className="flex flex-col gap-3 md:hidden">
              {data.map((item) => (
                <li key={item.id} className="rounded-lg border border-slate-200 bg-white p-4">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-semibold">{item.title}</h2>
                    <span className="whitespace-nowrap font-medium">{formatPrice(item.price_cents)}</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{item.category}</p>
                  <p className={`mt-2 text-sm ${item.stock > 0 ? 'text-slate-700' : 'text-red-600'}`}>
                    {stockLabel(item.stock)}
                  </p>
                </li>
              ))}
            </ul>

            {/* Tablets and desktops: a normal table */}
            <div className="hidden overflow-hidden rounded-lg border border-slate-200 bg-white md:block">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-100 text-slate-700">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">Item</th>
                    <th scope="col" className="px-4 py-3 font-medium">Category</th>
                    <th scope="col" className="px-4 py-3 font-medium">Price</th>
                    <th scope="col" className="px-4 py-3 font-medium">Availability</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3">{item.title}</td>
                      <td className="px-4 py-3">{item.category}</td>
                      <td className="px-4 py-3">{formatPrice(item.price_cents)}</td>
                      <td className="px-4 py-3">{stockLabel(item.stock)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
