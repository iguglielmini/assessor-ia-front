"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

import { useThemeStore } from "@/stores/theme-store";

function Toaster(props: ToasterProps) {
  const theme = useThemeStore((s) => s.theme);
  return (
    <Sonner
      theme={theme}
      position="top-right"
      richColors
      closeButton
      toastOptions={{ classNames: { toast: "font-sans" } }}
      {...props}
    />
  );
}

export { Toaster };
