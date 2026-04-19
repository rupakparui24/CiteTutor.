"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const token = window.localStorage.getItem("ai-tutor-token");
    router.replace(token ? "/dashboard" : "/auth");
  }, [router]);

  return <div className="p-10 text-sm text-slate-600">Routing...</div>;
}
