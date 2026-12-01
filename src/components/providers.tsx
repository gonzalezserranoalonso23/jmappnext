"use client";

import { Toaster } from "react-hot-toast";
import { ThemeController } from "@/components/theme-controller";

export function Providers({ children }: { children: React.ReactNode }) {
  return <><ThemeController /><Toaster position="top-right" toastOptions={{ duration: 3500 }} />{children}</>;
}

