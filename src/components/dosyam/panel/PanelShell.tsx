// Kişisel panel kabuğu (CEO 2026-12-05): Growtify müşteri panosu düzeni — üst çubuk, solda bölümlü menü,
// koyu ve açık tema. Menü bölümleri büyüdükçe yeni modül "Yakında"dan gerçek bağlantıya geçer.
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Lock, Menu, Sparkles } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import PanelCikis from "./PanelCikis";

export interface NavItem {
  key: string;
  label: string;
  icon: LucideIcon;
  href?: string; // yoksa "Yakında"
  badge?: string;
  external?: boolean;
}
export interface NavSection {
  baslik?: string;
  items: NavItem[];
}

const cls = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

function Nav({ sections, active }: { sections: NavSection[]; active: string }) {
  return (
    <nav className="flex flex-col gap-4 px-2 py-3" aria-label="Panel menüsü">
      {sections.map((sec, i) => (
        <div key={sec.baslik ?? i}>
          {sec.baslik && (
            <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-500">{sec.baslik}</p>
          )}
          <ul className="space-y-0.5">
            {sec.items.map((it) => {
              const Icon = it.href ? it.icon : Lock;
              const on = it.key === active;
              const inner = (
                <>
                  <Icon className="h-4 w-4 shrink-0" aria-hidden />
                  <span className="flex-1 truncate">{it.label}</span>
                  {!it.href ? (
                    <span className="rounded-full border border-slate-300 px-2 text-[10px] text-slate-500 dark:border-slate-700 dark:text-slate-400">
                      Yakında
                    </span>
                  ) : (
                    it.badge && <span className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400">{it.badge}</span>
                  )}
                </>
              );
              const base = "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors";
              if (!it.href)
                return (
                  <li key={it.key}>
                    <span className={cls(base, "cursor-default text-slate-400 dark:text-slate-600")}>{inner}</span>
                  </li>
                );
              const look = on
                ? "bg-slate-200/70 font-medium text-slate-900 dark:bg-slate-800 dark:text-slate-100"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200";
              return (
                <li key={it.key}>
                  {it.external ? (
                    <a href={it.href} target="_blank" rel="noopener" className={cls(base, look)}>
                      {inner}
                    </a>
                  ) : (
                    <Link href={it.href} aria-current={on ? "page" : undefined} className={cls(base, look)}>
                      {inner}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export default function PanelShell({
  ad,
  altBaslik,
  nav,
  active,
  asistanHref,
  children,
}: {
  ad: string;
  altBaslik: string;
  nav: NavSection[];
  active: string;
  asistanHref?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b border-slate-200 bg-white/95 px-3 backdrop-blur sm:px-4 dark:border-slate-800 dark:bg-slate-950/95">
        <Link href="/dosyam" className="flex min-w-0 items-center gap-2" aria-label="Panel ana sayfası">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#5d47f0]/40 bg-[#5d47f0]/10 text-sm font-bold text-[#5d47f0] dark:bg-[#5d47f0]/20 dark:text-[#b4a9ff]">
            G
          </span>
          <span className="hidden min-w-0 sm:block">
            <span className="block truncate text-sm font-semibold">{ad}</span>
            <span className="block truncate text-[10px] text-slate-500">{altBaslik}</span>
          </span>
        </Link>
        <div className="flex-1" />
        {asistanHref && (
          <Link
            href={asistanHref}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 px-2.5 text-xs font-medium text-white shadow-sm hover:from-purple-500 hover:via-fuchsia-500 hover:to-pink-500"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            <span className="hidden sm:inline">Growtify Asistanı</span>
          </Link>
        )}
        <ThemeToggle />
        <PanelCikis />
      </header>

      {/* Mobil: menü açılır liste */}
      <details className="border-b border-slate-200 bg-white md:hidden dark:border-slate-800 dark:bg-slate-950">
        <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-sm font-medium">
          <Menu className="h-4 w-4" aria-hidden /> Menü
        </summary>
        <Nav sections={nav} active={active} />
      </details>

      <div className="flex min-h-0 flex-1">
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-64 shrink-0 overflow-y-auto border-r border-slate-200 bg-white md:block dark:border-slate-800 dark:bg-slate-950">
          <Nav sections={nav} active={active} />
        </aside>
        <div className="min-w-0 flex-1 px-4 py-5 sm:px-6 sm:py-6">
          <div className="mx-auto max-w-6xl">{children}</div>
        </div>
      </div>
    </div>
  );
}

// Ortak parçalar
export const kart = "rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900";
export const etiket = "text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400";
export const birincilDugme =
  "inline-flex h-9 items-center rounded-md bg-[#5d47f0] px-3.5 text-sm font-medium text-white hover:bg-[#4b37d8] disabled:opacity-50";
export const ikincilDugme =
  "inline-flex h-9 items-center rounded-md border border-slate-300 px-3.5 text-sm text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800";
