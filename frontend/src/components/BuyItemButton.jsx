import { Link } from 'react-router-dom';
import { usePlaceOrder } from '../hooks/useCommerce.js';
import { useMe } from '../hooks/useAuth.js';
import { formatPrice } from '../lib/format.js';

// Buy one unit of an inventory item from the wallet. Shows the result inline.
export default function BuyItemButton({ item }) {
  const { data: user } = useMe();
  const order = usePlaceOrder();

  if (!user) {
    return <Link to="/account" className="text-sm font-medium text-teal-700 underline">Log in to buy</Link>;
  }
  if (item.stock < 1) return <span className="text-sm text-red-600">Out of stock</span>;

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        disabled={order.isPending}
        onClick={() => order.mutate({ item_type: 'inventory', item_id: item.id })}
        className="rounded-md bg-teal-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-50"
      >
        {order.isPending ? 'Buying…' : `Buy for ${formatPrice(item.price_cents)}`}
      </button>
      {order.isError && <span className="text-xs text-red-600">{order.error.message}</span>}
      {order.isSuccess && <span className="text-xs text-teal-700">Ordered. See My orders.</span>}
    </div>
  );
}
