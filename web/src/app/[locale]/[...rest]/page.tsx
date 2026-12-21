import { notFound } from 'next/navigation';

// Any address that is not a real page ends up here, so the 404 page is drawn inside the site layout.
export default function CatchAll() {
  notFound();
}
