import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section>
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="mt-2 text-slate-600">
        That page does not exist. <Link to="/" className="text-teal-700 underline">Go home</Link>.
      </p>
    </section>
  );
}
