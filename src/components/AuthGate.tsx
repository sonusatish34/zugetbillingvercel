"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getAuthToken, getAppUserId, getUserRoleId, isFullyAuthenticated } from "@/lib/auth";

export default function AuthGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const [ready, setReady] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  // Handle hydration - only run auth check after component mounts
  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) return;

    const token = getAuthToken();
    const userRoleId = getUserRoleId();
    const appUserId = getAppUserId();
    const fullyAuthenticated = isFullyAuthenticated();

    if (pathname === "/login" || pathname === "/approval-login") {
      if (fullyAuthenticated) {
        router.replace("/");
        return;
      }
      setReady(true);
      return;
    }

    if (!fullyAuthenticated) {
      router.replace("/login");
      return;
    }

    setReady(true);
  }, [router, pathname, isMounted]);

  // During SSR and hydration, render nothing to prevent mismatch
  if (!isMounted || !ready) return null;

  return <>{children}</>;
}
