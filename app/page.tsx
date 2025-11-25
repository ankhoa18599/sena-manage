"use client";

import {useEffect} from "react";
import {useRouter} from "next/navigation";
import {CreditCard} from "lucide-react";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.push("/login");
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <CreditCard className="h-12 w-12 animate-pulse text-primary" />
        <p className="text-muted-foreground">Đang chuyển hướng...</p>
      </div>
    </div>
  );
}
