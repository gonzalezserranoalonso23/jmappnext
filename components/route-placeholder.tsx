import Link from 'next/link';
import { NavigationFrame } from '@/components/navigation-frame';

interface RoutePlaceholderProps {
  title: string;
  description: string;
  adminOnly?: boolean;
}

export function RoutePlaceholder({ title, description, adminOnly = false }: RoutePlaceholderProps) {
  return (
    <NavigationFrame adminOnly={adminOnly}>
      <div className="page-content-shell px-4 py-10 text-[var(--foreground)] sm:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="border-b border-[var(--border)] pb-6">
            <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
          </div>
          <div className="mt-8 rounded-lg border border-[var(--border)] bg-[var(--card)] p-6">
            <p className="text-sm text-[var(--muted-foreground)]">{description}</p>
            <Link
              href="/"
              className="mt-5 inline-flex rounded-md bg-[#d92f39] px-4 py-2 text-sm font-medium text-white hover:bg-[#b8202a]"
            >
              Volver al inicio
            </Link>
          </div>
        </div>
      </div>
    </NavigationFrame>
  );
}
