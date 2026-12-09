import { Link } from 'react-router-dom';

const cards = [
  { to: '/services', title: 'Services', text: 'Phone checks, unlocks and digital marketing setup.' },
  { to: '/inventory', title: 'Digital inventory', text: 'Gift cards, software keys and eSIM plans in stock.' },
  { to: '/imei', title: 'IMEI service', text: 'Submit a phone IMEI and track the request.' },
];

export default function Home() {
  return (
    <section>
      <h1 className="text-2xl font-bold sm:text-3xl">GSM Hub</h1>
      <p className="mt-2 max-w-2xl text-slate-600">
        One place for mobile services and digital goods, with clear prices and tracked requests.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.to} to={c.to} className="rounded-lg border border-slate-200 bg-white p-5 hover:border-slate-400">
            <h2 className="font-semibold">{c.title}</h2>
            <p className="mt-1 text-sm text-slate-600">{c.text}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
