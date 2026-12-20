import type { Metadata } from "next";
import { Suspense } from "react";
import { ForgotForm } from "../AuthForms";

export const metadata: Metadata = { title: "Reset password", robots: { index: false, follow: true } };

export default function Page() {
  return (
    <Suspense>
      <ForgotForm />
    </Suspense>
  );
}
