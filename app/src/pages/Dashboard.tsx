import { AppShell, type AppTab } from "@/components/app/AppShell";
import { AccountView, type AccountSection } from "@/components/app/AccountView";
import { ArticleReader } from "@/components/app/ArticleReader";
import { ExploreView } from "@/components/app/ExploreView";
import { FeedView } from "@/components/app/FeedView";
import { MarketView } from "@/components/app/MarketView";
import { NotificationCenter } from "@/components/app/NotificationCenter";
import { SourcesView } from "@/components/app/SourcesView";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useAuth } from "@/hooks/use-auth";
import { useNativePush } from "@/hooks/use-native-push";
import { useOfflineQuery } from "@/hooks/use-offline-query";
import { useNotifyOnNew, useWebPush } from "@/hooks/use-web-push";
import { isNativeAndroid } from "@/lib/capacitor";
import { useAction, useMutation, useQuery } from "convex/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState<AppTab>("akis");
  const [feedSearch, setFeedSearch] = useState("");
  const [accountSection, setAccountSection] =
    useState<AccountSection>("kaydedilenler");
  const [openArticleId, setOpenArticleId] = useState<Id<"articles"> | null>(
    null,
  );

  const toggleBookmark = useMutation(api.news.toggleBookmark);
  const syncNews = useAction(api.siteSync.syncNews);

  const savedIds =
    useOfflineQuery<Id<"articles">[]>(
      api.news.myBookmarkIds,
      {},
      "bookmark-ids",
    ) ?? [];
  const notifications = useQuery(api.news.myNotifications, {});
  const prefs = useQuery(api.news.myPrefs);
  const syncState = useQuery(api.news.latestSync);

  const push = useWebPush();
  const { permission, error: permissionError, request, show } = push;

  // Android'de FCM tokenı kaydedilir; bildirime dokununca ilgili haber/sekme açılır.
  const handleNativePushOpen = useCallback(
    (data: Record<string, string>) => {
      const target = data.tab;
      if (
        target === "akis" ||
        target === "kesfet" ||
        target === "kaynaklar" ||
        target === "pazar" ||
        target === "bildirimler" ||
        target === "hesap"
      ) {
        setTab(target);
      }
      if (data.articleId) {
        setOpenArticleId(data.articleId as Id<"articles">);
      }
    },
    [],
  );

  const removePushToken = useMutation(api.push.removeToken);
  const { token: nativePushToken } = useNativePush(
    isNativeAndroid() && (prefs?.pushEnabled ?? true),
    0,
    handleNativePushOpen,
  );

  // Pull the newsroom in on open, unless the scheduled sync just ran.
  const syncRequested = useRef(false);
  useEffect(() => {
    if (syncRequested.current || syncState === undefined) return;
    if (syncState && Date.now() - syncState.lastRunAt < 15 * 60 * 1000) return;
    syncRequested.current = true;
    void syncNews({}).catch(() => {
      // The timeline keeps whatever was mirrored by the last successful run.
    });
  }, [syncNews, syncState]);

  const deliver = useCallback(
    (payload: { title: string; body: string; tag?: string }) => {
      if (show(payload)) return true;
      // Without system permission the in-app inbox still works; surface the
      // story as a toast so the delivery pipeline stays visible.
      toast(payload.title, { description: payload.body });
      return false;
    },
    [show],
  );

  const toPayload = useCallback(
    (notification: {
      _id: string;
      title: string;
      body: string;
    }) => ({
      title: notification.title,
      body: notification.body,
      tag: notification._id,
    }),
    [],
  );

  useNotifyOnNew(
    notifications,
    deliver,
    prefs?.pushEnabled ?? true,
    toPayload,
  );

  const handleToggleSave = (articleId: Id<"articles">) => {
    void toggleBookmark({ articleId })
      .then((result) => {
        toast.success(result.saved ? "Haber kaydedildi" : "Kayıt kaldırıldı", {
          description: result.saved
            ? "Hesabım > Kaydedilenler bölümünden ulaşabilirsiniz."
            : undefined,
        });
      })
      .catch((error: unknown) => {
        toast.error("İşlem tamamlanamadı", {
          description:
            error instanceof Error ? error.message : "Beklenmeyen bir hata.",
        });
      });
  };

  /** Sends a fair, outlet or stream topic into the feed and opens that tab. */
  const handleSearchArticles = (term: string) => {
    setFeedSearch(term);
    setTab("akis");
  };

  const handleSignOut = async () => {
    // Bu cihazın push tokenı çıkış yapan hesaptan ayrılsın.
    if (nativePushToken) {
      await removePushToken({ token: nativePushToken }).catch(() => {});
    }
    await signOut();
    navigate("/");
  };

  const unreadCount = notifications?.filter((row) => !row.readAt).length ?? 0;

  return (
    <>
      <AppShell tab={tab} onTabChange={setTab} unreadCount={unreadCount}>
        {tab === "akis" && (
          // `key` remounts the feed when a fair or outlet pre-fills the search.
          <FeedView
            key={feedSearch}
            userName={user?.name ?? undefined}
            savedIds={savedIds}
            onOpenArticle={setOpenArticleId}
            onToggleSave={handleToggleSave}
            initialSearch={feedSearch}
          />
        )}

        {tab === "kesfet" && (
          <ExploreView onSearchArticles={handleSearchArticles} />
        )}

        {tab === "kaynaklar" && (
          <SourcesView onSearchArticles={handleSearchArticles} />
        )}

        {tab === "pazar" && <MarketView isEditor={user?.role === "admin"} />}

        {tab === "bildirimler" && (
          <NotificationCenter
            permission={permission}
            permissionError={permissionError}
            onRequestPermission={() => void request()}
            onOpenArticle={setOpenArticleId}
            onEditPrefs={() => {
              setAccountSection("ayarlar");
              setTab("hesap");
            }}
            isEditor={user?.role === "admin"}
          />
        )}

        {tab === "hesap" && (
          <AccountView
            key={accountSection}
            initialSection={accountSection}
            name={user?.name ?? undefined}
            email={user?.email ?? undefined}
            role={user?.role ?? undefined}
            savedIds={savedIds}
            unreadCount={unreadCount}
            permission={permission}
            permissionError={permissionError}
            onRequestPermission={() => void request()}
            onTestNotification={() => {
              const delivered = show({
                title: "Makine Nabzı",
                body: "Bildirimler çalışıyor. Yeni haberler burada görünecek.",
                tag: "test",
              });
              if (!delivered) {
                toast("Bildirimler çalışıyor", {
                  description: "Cihaz izni açılınca bildirim alanına da düşer.",
                });
              }
            }}
            onOpenArticle={setOpenArticleId}
            onToggleSave={handleToggleSave}
            onBrowseFeed={() => setTab("akis")}
            onSignOut={handleSignOut}
          />
        )}
      </AppShell>

      <ArticleReader
        articleId={openArticleId}
        onClose={() => setOpenArticleId(null)}
        savedIds={savedIds}
        onToggleSave={handleToggleSave}
      />
    </>
  );
}
