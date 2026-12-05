"use client";
import { LogOut } from "lucide-react";

export default function PanelCikis() {
  return (
    <button
      type="button"
      aria-label="Çıkış"
      title="Çıkış"
      onClick={async () => {
        await fetch("/api/dosyam/cikis", { method: "POST" });
        window.location.href = "/dosyam";
      }}
      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-500 hover:text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
    >
      <LogOut className="h-3.5 w-3.5" aria-hidden />
    </button>
  );
}
