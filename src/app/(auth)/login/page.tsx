import type { Metadata } from "next";
import { Suspense } from "react";

import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage() {
  // useSearchParams (o "next" do redirecionamento) precisa de Suspense com Cache Components.
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
