import {
  Boxes,
  ClipboardList,
  FileBarChart,
  House,
  Package,
  PackageOpen,
  Tags,
  UsersRound,
} from 'lucide-react';
import type { Route } from 'next';

export type NavigationLink = { label: string; href: Route; icon: typeof House };
export type NavigationGroup = { label: string; icon: typeof House; items: NavigationLink[] };

export const navigation: NavigationLink[] = [
  { label: 'Inicio', href: '/', icon: House },
  { label: 'Salidas', href: '/stock-issues', icon: PackageOpen },
  { label: 'Entradas', href: '/purchases', icon: Package },
  { label: 'Inventario', href: '/inventory', icon: Boxes },
];

export const navigationGroups: NavigationGroup[] = [
  {
    label: 'Reportes',
    icon: FileBarChart,
    items: [
      { label: 'Asistencia', href: '/attendance', icon: ClipboardList },
      { label: 'Ventas', href: '/sales', icon: Package },
    ],
  },
  {
    label: 'Catálogos',
    icon: Boxes,
    items: [
      { label: 'Productos', href: '/products', icon: Package },
      { label: 'Categorías', href: '/categories', icon: Tags },
      { label: 'Proveedores', href: '/suppliers', icon: UsersRound },
      { label: 'Usuarios', href: '/users', icon: UsersRound },
    ],
  },
];
