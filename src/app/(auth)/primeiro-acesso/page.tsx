import type { Metadata } from "next";

import { FirstAccessForm } from "@/features/auth/components/first-access-form";

export const metadata: Metadata = { title: "Crie a sua senha" };

export default function FirstAccessPage() {
  return <FirstAccessForm />;
}
