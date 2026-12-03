'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/axios';
import { NavigationFrame } from '@/components/navigation-frame';

type AttendanceRecord = {
  id: string;
  userId: string;
  attendanceDate: string;
  checkIn: string | null;
  checkOut: string | null;
  status: string;
};

type AttendanceResponse = {
  attendance: AttendanceRecord[];
};

const formatDate = (date: string) =>
  new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'medium',
  }).format(new Date(`${date}T00:00:00`));

export default function AttendancePage() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (from && to && from > to) {
      setError('La fecha inicial no puede ser posterior a la fecha final.');
      setRecords([]);
      return;
    }

    const loadAttendance = async () => {
      setLoading(true);
      setError('');

      try {
        const params = new URLSearchParams();
        if (from) params.set('from', from);
        if (to) params.set('to', to);
        const query = params.toString();
        const { data } = await api.get<AttendanceResponse>(
          `/api/attendance${query ? `?${query}` : ''}`,
        );
        setRecords(data.attendance);
      } catch {
        setError('No se pudo cargar el reporte de asistencias.');
      } finally {
        setLoading(false);
      }
    };

    loadAttendance();
  }, [from, to]);

  return (
    <NavigationFrame adminOnly>
      <div className="page-content-shell mx-auto max-w-5xl px-3 py-8 sm:px-6">
        <div className="border-b border-[var(--border)] pb-6">
          <h1 className="text-3xl font-semibold">Reporte de asistencias</h1>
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
          <h2 className="font-semibold">Asistencias registradas</h2>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            {loading ? 'Cargando reporte…' : `${records.length} registro(s)`}
          </p>

          {records.length ? (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="border-b border-[var(--border)] text-[var(--muted-foreground)]">
                  <tr>
                    <th className="px-3 py-3 font-medium">Fecha</th>
                    <th className="px-3 py-3 font-medium">Entrada</th>
                    <th className="px-3 py-3 font-medium">Salida</th>
                    <th className="px-3 py-3 font-medium">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((record) => (
                    <tr key={record.id} className="border-b border-[var(--border)] last:border-0">
                      <td className="px-3 py-3">{formatDate(record.attendanceDate)}</td>
                      <td className="px-3 py-3">{record.checkIn || '—'}</td>
                      <td className="px-3 py-3">{record.checkOut || '—'}</td>
                      <td className="px-3 py-3">{record.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-6 text-sm text-[var(--muted-foreground)]">
              No hay asistencias para el rango seleccionado.
            </p>
          )}
        </section>
      </div>
    </NavigationFrame>
  );
}
