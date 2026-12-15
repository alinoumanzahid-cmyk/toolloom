import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container hero">
      <h1>Page not found</h1>
      <p className="lead">We could not find that page.</p>
      <Link href="/" className="btn btn-primary">Browse all tools</Link>
    </div>
  );
}
