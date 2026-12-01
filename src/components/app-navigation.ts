import { Boxes, ClipboardList, FileBarChart, House, Package, PackageOpen, UsersRound } from "lucide-react";
import type { Route } from "next";

export type NavigationLink = { label: string; href: Route; icon: typeof House };
export type NavigationGroup = { label: string; icon: typeof House; items: NavigationLink[] };

export const navigation: NavigationLink[] = [
  { label: "Inicio", href: "/", icon: House },
  { label: "Salidas", href: "/salidas", icon: PackageOpen },
  { label: "Entradas", href: "/entradas", icon: Package },
  { label: "Inventario", href: "/inventario", icon: Boxes },
  { label: "Proveedores", href: "/proveedores", icon: UsersRound },
];

export const navigationGroups: NavigationGroup[] = [
  { label: "Reportes", icon: FileBarChart, items: [{ label: "Asistencia", href: "/asistencia", icon: ClipboardList }, { label: "Ventas", href: "/ventas", icon: Package }] },
  { label: "Catálogos", icon: Boxes, items: [{ label: "Productos", href: "/catalogos/productos", icon: Package }, { label: "Proveedores", href: "/catalogos/proveedores", icon: UsersRound }, { label: "Usuarios", href: "/catalogos/usuarios", icon: UsersRound }, { label: "Tipos de pago", href: "/catalogos/tipos-de-pago", icon: ClipboardList }] },
];
