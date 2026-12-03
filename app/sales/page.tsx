'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/axios';
import { NavigationFrame } from '@/components/navigation-frame';

type SaleReportItem = {
  id: string;
  quantity: number;
  unitPriceCents: number;
  totalCents: number;
};

type SaleReport = {
  id: string;
  paymentMethod: 'CARD' | 'CASH';
  totalCents: number;
  createdAt: string;
  items: SaleReportItem[];
};

type SalesResponse = {
  sales: SaleReport[];
};

const formatCurrency = (cents: number) =>
  new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(cents / 100);

const formatDate = (date: string) =>
  new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(date));

export default function SalesPage() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [sales, setSales] = useState<SaleReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (from && to && from > to) {
      setError('La fecha inicial no puede ser posterior a la fecha final.');
      setSales([]);
      return;
    }

    const loadSales = async () => {
      setLoading(true);
      setError('');

      try {
        const params = new URLSearchParams();
        if (from) params.set('from', from);
        if (to) params.set('to', to);
        const query = params.toString();
        const { data } = await api.get<SalesResponse>(
          `/api/sales${query ? `?${query}` : ''}`,
        );
        setSales(data.sales);
      } catch {
        setError('No se pudo cargar el reporte de ventas.');
      } finally {
        setLoading(false);
      }
    };

    loadSales();
  }, [from, to]);

  const total = sales.reduce((sum, sale) => sum + sale.totalCents, 0);

  return (
    <NavigationFrame adminOnly>
      <div className="page-content-shell mx-auto max-w-5xl px-3 py-8 sm:px-6">
        <div className="border-b border-[var(--border)] pb-6">
          <h1 className="text-3xl font-semibold">Reporte de ventas</h1>
        </div>

        <section className="mt-8 rounded-lg border border-[var(--border)] bg-[var(--card)] p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium">
              Desde
              <input
                type="date"
                value={from}
                onChange={(event) => setFrom(event.target.value)}
                className="mt-2 h-10 w-full rounded-md border border-[var(--border)] bg-transparent px-3 text-sm"
              />
            </label>
            <label className="text-sm font-medium">
              Hasta
              <input
                type="date"
                value={to}
                onChange={(event) => setTo(event.target.value)}
                className="mt-2 h-10 w-full rounded-md border border-[var(--border)] bg-transparent px-3 text-sm"
              />
            </label>
          </div>
        </section>

        {error ? (
          <p role="alert" className="mt-6 text-sm text-[#d71920]">
            {error}
          </p>
        ) : null}

        <section className="mt-8 rounded-lg border border-[var(--border)] bg-[var(--card)] p-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold">Ventas registradas</h2>
              <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                {loading ? 'Cargando reporte…' : `${sales.length} venta(s)`}
              </p>
            </div>
            <p className="text-lg font-semibold">Total: {formatCurrency(total)}</p>
          </div>

          {sales.length ? (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="border-b border-[var(--border)] text-[var(--muted-foreground)]">
                  <tr>
                    <th className="px-3 py-3 font-medium">Fecha</th>
                    <th className="px-3 py-3 font-medium">Artículos</th>
                    <th className="px-3 py-3 font-medium">Pago</th>
                    <th className="px-3 py-3 text-right font-medium">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.map((sale) => (
                    <tr key={sale.id} className="border-b border-[var(--border)] last:border-0">
                      <td className="px-3 py-3">{formatDate(sale.createdAt)}</td>
                      <td className="px-3 py-3">
                        {sale.items.reduce((sum, item) => sum + item.quantity, 0)}
                      </td>
                      <td className="px-3 py-3">
                        {sale.paymentMethod === 'CARD' ? 'Tarjeta' : 'Efectivo'}
                      </td>
                      <td className="px-3 py-3 text-right font-medium">
                        {formatCurrency(sale.totalCents)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-6 text-sm text-[var(--muted-foreground)]">
              No hay ventas para el rango seleccionado.
            </p>
          )}
        </section>
      </div>
    </NavigationFrame>
  );
}
