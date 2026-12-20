import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "../AuthForms";

export const metadata: Metadata = { title: "Log in", robots: { index: false, follow: true } };

export default function Page() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
