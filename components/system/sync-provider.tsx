"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { initSync } from "@/lib/sync";

export function SyncProvider() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname.startsWith("/login")) return;
    void initSync();
  }, [pathname]);

  return null;
}