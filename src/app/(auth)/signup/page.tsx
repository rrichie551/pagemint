import type { Metadata } from "next";
import { Suspense } from "react";
import { SignupForm } from "../AuthForms";

export const metadata: Metadata = { title: "Sign up", robots: { index: true, follow: true } };

export default function Page() {
  return (
    <Suspense>
      <SignupForm />
    </Suspense>
  );
}
