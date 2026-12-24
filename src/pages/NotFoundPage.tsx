import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="empty">
      <h1>Page not found</h1>
      <p className="lede">That path is not on the academy map.</p>
      <Link className="btn" to="/">
        Back home
      </Link>
    </section>
  );
}
