"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function CartPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/checkout");
  }, [router]);

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 px-4 text-center">
      <p className="text-sm text-text-secondary">Redirecting to checkout...</p>
      <Link
        href="/checkout"
        className="text-sm font-semibold text-cobalt underline"
      >
        Continue to Checkout
      </Link>
    </div>
  );
}
