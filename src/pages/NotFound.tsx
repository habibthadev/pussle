import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

export const NotFound = () => (
  <main className="max-w-2xl mx-auto px-5 sm:px-6 lg:px-8 py-20 sm:py-28 text-center">
    <p className="font-mono text-xs font-medium uppercase tracking-widest text-orange-500">
      404 — invalid route
    </p>
    <h1 className="mt-4 font-sans text-5xl font-semibold tracking-tight text-neutral-100 leading-none">
      NOT FOUND
    </h1>
    <p className="mt-4 text-sm leading-relaxed text-neutral-450 max-w-sm mx-auto">
      This page was never in the plan. The board is one click away,
      and it already has a hole in it.
    </p>
    <Link to="/" className="inline-block mt-8">
      <Button variant="primary" size="md">
        Return to the puzzle
      </Button>
    </Link>
  </main>
);
