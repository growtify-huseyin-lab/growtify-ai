// Giriş ekranı çerçevesi: site başlığı /dosyam'da gizli olduğu için minimal Growtify başlığı + ortalanmış kart.
import ThemeToggle from "./ThemeToggle";
import { PANEL_ADI } from "@/lib/dosyam/panel";

export default function GirisKabuk({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="flex h-14 items-center gap-2 border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-950">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#5d47f0]/40 bg-[#5d47f0]/10 text-sm font-bold text-[#5d47f0] dark:bg-[#5d47f0]/20 dark:text-[#b4a9ff]">
          G
        </span>
        <span>
          <span className="block text-sm font-semibold">{PANEL_ADI}</span>
          <span className="block text-[10px] text-slate-500">Growtify AI · GROWT Programı</span>
        </span>
        <div className="flex-1" />
        <ThemeToggle />
      </header>
      <main className="px-4 py-10 sm:py-16">
        <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 [&>div]:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
