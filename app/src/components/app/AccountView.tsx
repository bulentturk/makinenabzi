import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { isNative } from "@/lib/capacitor";
import { cn } from "@/lib/utils";
import { useQuery } from "convex/react";
import {
  Bell,
  Bookmark,
  Info,
  LogOut,
  Settings2,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { useState } from "react";
import { InstallGuide } from "./InstallGuide";
import { SavedList } from "./SavedList";
import { SettingsPanel } from "./SettingsPanel";

export type AccountSection = "kaydedilenler" | "ayarlar" | "uygulama";

const SECTIONS: ReadonlyArray<{
  id: AccountSection;
  label: string;
  icon: typeof Bookmark;
}> = [
  { id: "kaydedilenler", label: "Kaydedilenler", icon: Bookmark },
  { id: "ayarlar", label: "Bildirim Ayarları", icon: Settings2 },
  { id: "uygulama", label: "Uygulama", icon: Smartphone },
];

function initials(name?: string) {
  if (!name) return "MN";
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toLocaleUpperCase("tr") ?? "")
    .join("");
}

const APP_VERSION = "1.1";

function AboutCard() {
  return (
    <section className="rounded-2xl border border-border/70 bg-card p-4 shadow-soft">
      <div className="flex items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Info className="size-4" />
        </span>
        <div>
          <p className="font-display text-[0.9rem] font-semibold">
            Makine Nabzı
          </p>
          <p className="mt-0.5 text-[0.76rem] text-muted-foreground">
            Sürüm {APP_VERSION} · makinenabzi.com
          </p>
        </div>
      </div>
      <p className="mt-3 text-[0.78rem] leading-relaxed text-muted-foreground">
        İş makinaları, madencilik, liman, tarım ve elektrifikasyon gündemini
        tek yerde toplayan saha uygulaması. Haber akışı makinenabzi.com
        yayınından otomatik güncellenir.
      </p>
    </section>
  );
}

export function AccountView({
  name,
  email,
  role,
  savedIds,
  unreadCount,
  permission,
  permissionError,
  onRequestPermission,
  onTestNotification,
  onOpenArticle,
  onToggleSave,
  onBrowseFeed,
  onSignOut,
  initialSection = "kaydedilenler",
}: {
  name?: string;
  email?: string;
  role?: string;
  savedIds: Id<"articles">[];
  unreadCount: number;
  permission: "unsupported" | "default" | "granted" | "denied";
  permissionError: string | null;
  onRequestPermission: () => void;
  onTestNotification?: () => void;
  onOpenArticle: (articleId: Id<"articles">) => void;
  onToggleSave: (articleId: Id<"articles">) => void;
  onBrowseFeed: () => void;
  onSignOut: () => void | Promise<void>;
  initialSection?: AccountSection;
}) {
  const [section, setSection] = useState<AccountSection>(initialSection);
  const prefs = useQuery(api.news.myPrefs);
  const isEditor = role === "admin";

  return (
    <div className="flex flex-col gap-4">
      <div className="px-1">
        <h1 className="font-display text-xl font-semibold tracking-tight">
          Hesabım
        </h1>
        <p className="mt-1 text-[0.82rem] text-muted-foreground">
          Profiliniz, kaydettikleriniz ve bildirim tercihleriniz
        </p>
      </div>

      <section className="rounded-2xl border border-border/70 bg-card p-4 shadow-soft">
        <div className="flex items-center gap-3">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[oklch(0.42_0.055_225)] to-[oklch(0.26_0.04_230)] font-display text-sm font-semibold text-primary-foreground">
            {initials(name)}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="truncate font-display text-[0.95rem] font-semibold">
                {name ?? "Makine Nabzı okuyucusu"}
              </p>
              {isEditor && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[0.64rem] font-semibold text-primary">
                  <ShieldCheck className="size-3" />
                  Editör
                </span>
              )}
            </div>
            <p className="truncate text-[0.76rem] text-muted-foreground">
              {email ?? "Misafir oturumu"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void onSignOut()}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border/80 px-2.5 py-1.5 text-[0.75rem] font-medium text-muted-foreground transition-colors hover:text-destructive"
          >
            <LogOut className="size-3.5" />
            Çıkış
          </button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-secondary/60 px-3 py-2.5">
            <p className="text-[0.68rem] font-medium text-muted-foreground">
              Kaydedilen
            </p>
            <p className="mt-0.5 font-display text-lg font-semibold">
              {savedIds.length}
            </p>
          </div>
          <div className="rounded-xl bg-secondary/60 px-3 py-2.5">
            <p className="text-[0.68rem] font-medium text-muted-foreground">
              Okunmamış
            </p>
            <p className="mt-0.5 font-display text-lg font-semibold">
              {unreadCount}
            </p>
          </div>
          <div className="rounded-xl bg-secondary/60 px-3 py-2.5">
            <p className="text-[0.68rem] font-medium text-muted-foreground">
              Sektör
            </p>
            <p className="mt-0.5 font-display text-lg font-semibold">
              {prefs ? (prefs.categories.length === 0 ? "Tümü" : prefs.categories.length) : "—"}
            </p>
          </div>
        </div>
      </section>

      <div
        role="tablist"
        aria-label="Hesabım bölümleri"
        className="flex gap-1 rounded-xl border border-border/70 bg-secondary/60 p-1"
      >
        {SECTIONS.map((item) => {
          const Icon = item.icon;
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSection(item.id)}
              className={cn(
                "inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-[0.76rem] font-semibold transition-colors",
                active
                  ? "bg-card text-foreground shadow-soft"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="size-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {section === "kaydedilenler" && (
        <SavedList
          savedIds={savedIds}
          onOpenArticle={onOpenArticle}
          onToggleSave={onToggleSave}
          onBrowseFeed={onBrowseFeed}
        />
      )}

      {section === "ayarlar" && (
        <SettingsPanel
          permission={permission}
          permissionError={permissionError}
          onRequestPermission={onRequestPermission}
          onTestNotification={onTestNotification}
        />
      )}

      {section === "uygulama" && (
        <div className="flex flex-col gap-3">
          <AboutCard />
          <div className="flex items-start gap-3 rounded-2xl border border-border/70 bg-surface-tint p-4">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground">
              <Bell className="size-4" />
            </span>
            <div>
              <p className="font-display text-[0.88rem] font-semibold">
                Bildirimler nasıl gelir?
              </p>
              <p className="mt-1 text-[0.78rem] leading-relaxed text-muted-foreground">
                Bildirimler önce bu uygulamadaki Bildirimler sekmesine düşer.
                Uygulama açıkken yeni haberler cihazın bildirim alanına da
                iletilir. Uygulama tamamen kapalıyken bildirim için sunucu
                taraflı gönderim (FCM) kurulmalıdır.
              </p>
            </div>
          </div>
          {!isNative() && <InstallGuide />}
        </div>
      )}
    </div>
  );
}
