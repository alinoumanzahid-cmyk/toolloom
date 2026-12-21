import Link from 'next/link';
import './globals.css';

// Shown for addresses that match no page at all. Pages inside a language show their own translated 404.
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body>
        <main id="main">
          <div className="container hero">
            <h1>Page not found</h1>
            <p className="lead">We could not find that page.</p>
            <Link href="/" className="btn btn-primary">Browse all tools</Link>
          </div>
        </main>
      </body>
    </html>
  );
}
