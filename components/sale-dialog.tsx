"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Formik, Form, Field } from "formik";
import { X } from "lucide-react";
import toast from "react-hot-toast";
import axios from "axios";
import { api } from "@/lib/axios";
import { useUiStore } from "@/lib/ui-store";

export function SaleDialog({ onSuccess }: { onSuccess: () => void }) {
  const dark = useUiStore((state) => state.theme === "dark");
  const surface = dark ? "bg-[#080808] text-[#f4f4f4]" : "bg-white text-[#111]";
  const muted = dark ? "text-[#929292]" : "text-[#666]";
  const field = dark ? "border-[#262626] bg-[#111] text-white" : "border-[#d7d7d7] bg-white text-[#111]";
  return <Dialog.Portal><Dialog.Overlay className="fixed inset-0 z-50 bg-black/70" /><Dialog.Content className={`fixed left-1/2 top-1/2 z-50 w-full max-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-lg border border-[#442124] p-6 shadow-[0_9px_22px_rgba(85,20,24,.16)] max-sm:inset-x-0 max-sm:top-0 max-sm:w-full max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-none ${surface}`}><div className="flex items-start justify-between"><div><Dialog.Title className="text-lg font-semibold">Nueva venta</Dialog.Title><Dialog.Description className={`mt-2 text-sm ${muted}`}>Registra una venta y actualiza el inventario.</Dialog.Description></div><Dialog.Close aria-label="Cerrar" className={`rounded-md p-2 ${muted} hover:bg-[#281416] hover:text-white`}><X size={17} /></Dialog.Close></div><Formik initialValues={{ productId: "product-cafe", quantity: 1, paymentMethod: "CASH" as "CARD" | "CASH" }} onSubmit={async (values, { setSubmitting }) => { try { await api.post("/api/sales", values); toast.success(`Venta registrada: ${values.quantity} unidad(es)`); onSuccess(); } catch (error: unknown) { toast.error(axios.isAxiosError(error) ? error.response?.data?.error || "No se pudo registrar la venta" : "No se pudo registrar la venta"); } finally { setSubmitting(false); } }}><Form><div className="mt-8 grid gap-4 sm:grid-cols-3"><label className="text-sm font-medium">Producto<Field as="select" name="productId" className={`mt-2 h-10 w-full rounded-md border px-3 text-sm outline-none focus:border-[#d71920] ${field}`}><option value="product-cafe">Café de altura 1kg</option><option value="product-libreta">Libreta de notas A5</option><option value="product-taza">Taza cerámica</option></Field></label><label className="text-sm font-medium">Cantidad<Field name="quantity" type="number" min="1" className={`mt-2 h-10 w-full rounded-md border px-3 text-sm outline-none focus:border-[#d71920] ${field}`} /></label><label className="text-sm font-medium">Pago<Field as="select" name="paymentMethod" className={`mt-2 h-10 w-full rounded-md border px-3 text-sm outline-none focus:border-[#d71920] ${field}`}><option value="CASH">Efectivo</option><option value="CARD">Tarjeta</option></Field></label></div><div className="mt-8 flex justify-end gap-2"><Dialog.Close className={`rounded-md px-3 py-2 text-sm ${muted} hover:text-[#d71920]`}>Cancelar</Dialog.Close><button type="submit" className="rounded-md bg-[#d71920] px-3 py-2 text-sm font-medium text-white hover:bg-[#a9141a]">Guardar venta</button></div></Form></Formik></Dialog.Content></Dialog.Portal>;
}
