'use client';

import Link from 'next/link';
import {
  ArrowUpRight,
  Bell,
  Command,
  ClipboardList,
  Ellipsis,
  GitBranch,
  Moon,
  Search,
  Settings2,
  Sun,
  Truck,
  UploadCloud,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { api } from '@/lib/axios';
import { useUiStore } from '@/lib/ui-store';
import { DesktopNavigation } from '@/components/desktop-navigation';
import { BottomNav } from '@/components/bottom-nav';
import { UserAvatar } from '@/components/user-avatar';
import { useRequiredAuth } from '@/lib/use-required-auth';

const projects = [
  { name: 'Inventario general', meta: '128 productos', status: 'Activo', accent: 'bg-[#d71920]' },
  {
    name: 'Ventas del mes',
    meta: '$48,290 MXN',
    status: '+12.8%',
    accent: 'bg-black dark:bg-white',
  },
  { name: 'Alertas de stock', meta: '7 productos', status: 'Revisar', accent: 'bg-[#d71920]' },
];

type SupplierToday = {
  id: string;
  name: string;
  orderDay: string | null;
  deliveryDay: string | null;
};

type SupplierTodayData = {
  today: string;
  suppliersOrderingToday: SupplierToday[];
  suppliersDeliveringToday: SupplierToday[];
};

function SupplierTodayCard({
  title,
  description,
  suppliers,
  icon: Icon,
  dark,
  muted,
  border,
}: {
  title: string;
  description: string;
  suppliers: SupplierToday[];
  icon: typeof Truck;
  dark: boolean;
  muted: string;
  border: string;
}) {
  return (
    <article className={`border ${border} p-6 ${dark ? 'bg-[#0b0b0b]' : 'bg-white'}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className={`text-sm ${muted}`}>{description}</p>
          <h2 className="mt-1 text-base font-semibold">{title}</h2>
        </div>
        <Icon size={19} className="text-[#d71920]" />
      </div>
      <p className="mt-6 text-4xl font-semibold tracking-[-.05em]">{suppliers.length}</p>
      <div className={`mt-5 border-t pt-4 text-sm ${dark ? 'border-[#262626]' : 'border-[#e5e5e5]'}`}>
        {suppliers.length ? (
          <ul className="space-y-2">
            {suppliers.map((supplier) => (
              <li key={supplier.id} className="flex items-center justify-between gap-3">
                <span className="font-medium">{supplier.name}</span>
                <span className={muted}>
                  {title.startsWith('Pedidos') ? supplier.orderDay : supplier.deliveryDay}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <span className={muted}>Ninguno registrado para hoy.</span>
        )}
      </div>
    </article>
  );
}

export function VercelShell() {
  const { theme, toggleTheme } = useUiStore();
  const { ready, user } = useRequiredAuth();
  const [supplierTodayData, setSupplierTodayData] = useState<SupplierTodayData | null>(null);
  useEffect(() => {
    api
      .get<SupplierTodayData>('/api/dashboard')
      .then(({ data }) => setSupplierTodayData(data))
      .catch(() => setSupplierTodayData(null));
  }, []);
  const dark = theme === 'dark';
  if (!ready || !user) return null;
  const muted = dark ? 'text-[#929292]' : 'text-[#666]';
  const border = dark ? 'border-[#262626]' : 'border-[#e5e5e5]';
  return (
    <div
      className={`${dark ? 'bg-[#080808] text-[#f4f4f4]' : 'bg-white text-[#111]'} min-h-screen font-sans transition-colors`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-md focus:bg-[#d71920] focus:px-3 focus:py-2 focus:text-sm focus:text-white"
      >
        Saltar al contenido principal
      </a>
      <div role="status" className="sr-only">
        Página Inicio
      </div>
      <nav
        aria-label="Navegación principal"
        className={`app-nav fixed left-0 right-0 top-0 z-50 border-b ${border} ${dark ? 'bg-[#080808]/95' : 'bg-white/95'} backdrop-blur-md`}
      >
        <div className="mx-auto w-full max-w-[1760px] px-3 sm:px-6 xl:px-8">
          <div className="flex h-14 min-w-0 items-center gap-2 xl:h-16 xl:gap-3">
            <Link
              href="/"
              className="flex shrink-0 items-center gap-2.5 rounded-sm text-lg font-bold"
            >
              <img
                src="/logo.svg"
                alt="JM"
                width="44"
                height="44"
                className="h-11 w-11 shrink-0 rounded-md"
              />
              <span className="sr-only 2xl:not-sr-only 2xl:inline">JM Control Panel</span>
            </Link>
            <DesktopNavigation />
            <div className="ml-auto flex items-center gap-1">
              <button
                onClick={toggleTheme}
                className={`rounded-md p-2 ${muted} hover:bg-[#281416] hover:text-white`}
                aria-label="Cambiar tema"
              >
                {dark ? <Sun size={17} /> : <Moon size={17} />}
              </button>
              <button
                className={`rounded-md p-2 ${muted} hover:bg-[#281416] hover:text-white`}
                aria-label="Notificaciones"
              >
                <Bell size={17} />
              </button>
              <UserAvatar dark={dark} />
            </div>
          </div>
        </div>
      </nav>
      <main
        id="main-content"
        tabIndex={-1}
        className="app-page-scroll min-h-0 overflow-x-hidden overflow-y-auto overscroll-y-contain pb-[var(--app-tab-height)] pt-[var(--app-nav-height)] focus:outline-none [-webkit-overflow-scrolling:touch]"
      >
        <div className="page-content-shell mx-auto w-full max-w-[1760px] px-3 py-8 sm:px-6 xl:px-8 xl:py-12">
          <div
            className={`mb-10 flex flex-col justify-between gap-6 border-b pb-8 ${border} sm:flex-row sm:items-end`}
          >
            <div>
              <p className={`mb-3 text-sm font-medium ${muted}`}>Panel general</p>
              <h1 className="text-3xl font-semibold tracking-[-.04em] sm:text-4xl">Resumen</h1>
              <p className={`mt-3 max-w-lg text-sm leading-6 ${muted}`}>
                Controla inventario, ventas y la operación de tu negocio desde un solo lugar.
              </p>
            </div>
          </div>
          <section className="mb-10 grid gap-5 md:grid-cols-2">
            <SupplierTodayCard
              title="Pedidos de hoy"
              description={`Proveedores que levantan pedido${supplierTodayData ? ` · ${supplierTodayData.today}` : ''}`}
              suppliers={supplierTodayData?.suppliersOrderingToday || []}
              icon={ClipboardList}
              dark={dark}
              muted={muted}
              border={border}
            />
            <SupplierTodayCard
              title="Entregas de hoy"
              description={`Proveedores que entregan${supplierTodayData ? ` · ${supplierTodayData.today}` : ''}`}
              suppliers={supplierTodayData?.suppliersDeliveringToday || []}
              icon={Truck}
              dark={dark}
              muted={muted}
              border={border}
            />
          </section>
          <section>
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold">Actividad reciente</h2>
                <p className={`mt-1 text-sm ${muted}`}>Una vista rápida de tu operación.</p>
              </div>
              <button
                className={`flex items-center gap-2 rounded-md border ${border} px-3 py-2 text-sm font-medium ${muted} hover:border-[#d71920] hover:text-[#d71920]`}
              >
                <Search size={15} /> <span className="hidden sm:inline">Buscar</span>
              </button>
            </div>
            <div
              className={`grid divide-y ${dark ? 'divide-[#262626]' : 'divide-[#e5e5e5]'} border ${border} md:grid-cols-3 md:divide-x md:divide-y-0`}
            >
              {projects.map((project) => (
                <article
                  key={project.name}
                  className={`group p-5 transition hover:border-[#d71920] ${dark ? 'bg-[#0b0b0b] hover:bg-[#1a0505]' : 'bg-white hover:bg-[#fff7f7]'} sm:p-6`}
                >
                  <div className="mb-10 flex items-start justify-between">
                    <div className={`h-2.5 w-2.5 rounded-full ${project.accent}`} />
                    <button
                      className={`opacity-0 transition group-hover:opacity-100 ${muted}`}
                      aria-label={`Opciones de ${project.name}`}
                    >
                      <Ellipsis size={18} />
                    </button>
                  </div>
                  <h3 className="text-sm font-semibold">{project.name}</h3>
                  <p className={`mt-2 text-sm ${muted}`}>{project.meta}</p>
                  <div
                    className={`mt-6 flex items-center justify-between border-t pt-4 text-xs ${dark ? 'border-[#262626]' : 'border-[#e5e5e5]'}`}
                  >
                    <span className={`font-medium ${muted}`}>{project.status}</span>
                    <ArrowUpRight size={14} className={muted} />
                  </div>
                </article>
              ))}
            </div>
          </section>
          <section className="mt-10 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
            <div className={`border ${border} p-6 ${dark ? 'bg-[#0b0b0b]' : 'bg-white'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold">Inventario</h2>
                  <p className={`mt-1 text-sm ${muted}`}>Estado actual de tus productos.</p>
                </div>
                <Settings2 size={17} className={muted} />
              </div>
              <div className="mt-10 flex items-end gap-3">
                <span className="text-5xl font-semibold tracking-[-.06em]">128</span>
                <span className={`mb-2 text-sm ${muted}`}>productos registrados</span>
              </div>
              <div className={`mt-8 h-1 ${dark ? 'bg-[#262626]' : 'bg-[#e5e5e5]'}`}>
                <div className="h-1 w-[82%] bg-[#d71920]" />
              </div>
              <div className={`mt-3 flex justify-between text-xs font-medium ${muted}`}>
                <span>82% en buen estado</span>
                <span>7 alertas</span>
              </div>
            </div>
            <div className={`border ${border} p-6 ${dark ? 'bg-[#0b0b0b]' : 'bg-white'}`}>
              <h2 className="text-base font-semibold">Acciones rápidas</h2>
              <div className={`mt-5 divide-y ${dark ? 'divide-[#262626]' : 'divide-[#e5e5e5]'}`}>
                <button
                  className={`flex w-full items-center gap-3 py-4 text-left text-sm font-medium ${muted} hover:text-[#d71920]`}
                >
                  <UploadCloud size={17} /> Importar inventario{' '}
                  <ArrowUpRight size={14} className="ml-auto" />
                </button>
                <button
                  className={`flex w-full items-center gap-3 py-4 text-left text-sm font-medium ${muted} hover:text-[#d71920]`}
                >
                  <GitBranch size={17} /> Ver reportes{' '}
                  <ArrowUpRight size={14} className="ml-auto" />
                </button>
                <button
                  className={`flex w-full items-center gap-3 py-4 text-left text-sm font-medium ${muted} hover:text-[#d71920]`}
                >
                  <Command size={17} /> Configurar tienda{' '}
                  <ArrowUpRight size={14} className="ml-auto" />
                </button>
              </div>
            </div>
          </section>
          <footer
            className={`mt-16 flex flex-col gap-3 border-t pt-5 text-xs ${border} ${muted} sm:flex-row sm:items-center sm:justify-between`}
          >
            <span>JM Control Panel · Operación simple para negocios en crecimiento.</span>
            <span>© 2026</span>
          </footer>
        </div>
      </main>
      <BottomNav dark={dark} />
    </div>
  );
}
