"use client";

import { useEffect } from "react";
import { useRouter } from "@/i18n/navigation";
import { useCurrentUser } from "@/hooks/useAuth";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: user, isLoading, isError, refetch, isFetching } = useCurrentUser();

  useEffect(() => {
    if (!isLoading && !isError && !user) {
      router.replace("/admin/login");
    }
  }, [isLoading, isError, user, router]);

  if (isLoading) {
    return <div role="status" aria-live="polite" className="grid min-h-screen place-items-center bg-slate-50 text-sm font-semibold text-slate-600">Checking your session…</div>;
  }

  if (isError) {
    return <div role="alert" className="grid min-h-screen place-items-center bg-slate-50 p-6"><div className="max-w-md rounded-2xl border bg-white p-7 text-center shadow-sm"><h1 className="text-xl font-bold text-brand-navy">We couldn’t verify your session</h1><p className="mt-2 text-sm text-slate-600">The server may be temporarily unavailable. You have not been signed out.</p><button type="button" disabled={isFetching} onClick={() => refetch()} className="mt-5 rounded-xl bg-brand-navy px-5 py-3 text-sm font-bold text-white disabled:opacity-60">{isFetching ? "Trying again…" : "Try again"}</button></div></div>;
  }

  if (!user) {
    return <div role="status" className="grid min-h-screen place-items-center bg-slate-50 text-sm font-semibold text-slate-600">Redirecting to sign in…</div>;
  }

  return <>{children}</>;
}
