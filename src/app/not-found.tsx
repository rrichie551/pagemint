import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function NotFound() {
  return (
    <main className="container-x flex min-h-dvh flex-col items-center justify-center text-center">
      <Logo />
      <h1 className="mt-8 font-display text-4xl font-bold">Page not found</h1>
      <p className="mt-2 text-ink-soft">That page doesn&apos;t exist, or it moved.</p>
      <Link href="/" className="btn btn-primary mt-6">Back to home</Link>
    </main>
  );
}
