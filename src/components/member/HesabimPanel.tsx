import { useAction, useMutation, useQuery } from "convex/react";
import { useEffect, useState, type FormEvent } from "react";
import {
  api,
  CATEGORY_LABEL,
  errorMessage,
  formatDate,
  formatNumber,
  formatPrice,
  href,
  listingHref,
  loginHref,
  STATUS,
  type Contribution,
  type ManagedListing,
  type NewsArticle,
  type NotificationItem,
  type Quota,
  type WatchPrefs,
} from "../../lib/member";
import { MemberGate, MemberProvider, useMember } from "./MemberProvider";

type Flash = { tone: "ok" | "err"; text: string } | null;

type CategoryStats = {
  total: number;
  categories: { label: string; count: number }[];
};

type PanelTab =
  | "bildirimler"
  | "kaydedilenler"
  | "favoriler"
  | "takip"
  | "katkilar"
  | "ilanlarim"
  | "moderasyon";

function readInitialTab(): PanelTab {
  if (typeof window === "undefined") return "kaydedilenler";
  const requested = new URLSearchParams(window.location.search).get("sekme");
  if (
    requested === "bildirimler" ||
    requested === "favoriler" ||
    requested === "takip" ||
    requested === "katkilar" ||
    requested === "ilanlarim" ||
    requested === "moderasyon"
  ) {
    return requested;
  }
  return "kaydedilenler";
}

/**
 * Sitenin kendi tasarımıyla çalışan üye paneli.
 *
 * Uygulamadaki (`/app/`) hesapla aynı Convex fonksiyonlarını kullanır:
 * ilanlarım, kota ve editör onay kuyruğu. Görsel dil tamamen siteye aittir.
 */
export default function HesabimPanel({ convexUrl }: { convexUrl: string }) {
  return (
    <MemberProvider convexUrl={convexUrl}>
      <MemberGate
        title="Hesabınızı görmek için giriş yapın"
        description="İlanlarınızı, onay durumlarını ve editör kuyruğunu bu sayfadan yönetin."
      >
        <Panel convexUrl={convexUrl} />
      </MemberGate>
    </MemberProvider>
  );
}

function Panel({ convexUrl }: { convexUrl: string }) {
  const { user, signOut } = useMember();
  const listings = useQuery(api.listings.myListings) as
    | ManagedListing[]
    | undefined;
  const quota = useQuery(api.listings.myQuota) as Quota | null | undefined;
  const pending = useQuery(api.listings.pendingQueue) as
    | ManagedListing[]
    | undefined;
  const bookmarks = useQuery(api.news.myBookmarks) as
    | NewsArticle[]
    | undefined;
  const favorites = useQuery(api.listings.myFavorites) as
    | ManagedListing[]
    | undefined;
  const prefs = useQuery(api.news.myPrefs) as WatchPrefs | undefined;
  const categoryStats = useQuery(api.news.categoryStats) as
    | CategoryStats
    | undefined;
  const outlets = useQuery(api.sources.outletStats) as
    | { name: string; published: number }[]
    | undefined;
  const newsFeed = useQuery(api.news.feed, { limit: 100 }) as
    | NewsArticle[]
    | undefined;
  const notifications = useQuery(api.news.myNotifications, {
    limit: 50,
  }) as NotificationItem[] | undefined;
  const myContributions = useQuery(api.contributions.myContributions) as
    | Contribution[]
    | undefined;
  const pendingContributions = useQuery(api.contributions.pendingQueue) as
    | Contribution[]
    | undefined;

  const isEditor = user?.role === "admin";
  const [tab, setTab] = useState<PanelTab>(readInitialTab);
  const unreadCount =
    notifications?.filter((item) => !item.readAt).length ?? 0;
  const [flash, setFlash] = useState<Flash>(null);

  useEffect(() => {
    const amount = new URLSearchParams(window.location.search).get("islem");
    if (amount === "gonderildi") {
      setFlash({
        tone: "ok",
        text: "İlanınız editör onayına gönderildi. Onaylandığında ilanlar sayfasında yayınlanır.",
      });
    } else if (amount === "guncellendi") {
      setFlash({
        tone: "ok",
        text: "İlanınız güncellendi ve yeniden editör onayına gönderildi.",
      });
    }
    if (amount) {
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  useEffect(() => {
    if (!flash) return;
    const timer = window.setTimeout(() => setFlash(null), 9000);
    return () => window.clearTimeout(timer);
  }, [flash]);

  const rows = listings ?? [];
  const approved = rows.filter((row) => row.status === "approved").length;
  const waiting = rows.filter((row) => row.status === "pending").length;
  const views = rows.reduce((total, row) => total + (row.views ?? 0), 0);
  const favoritesCount = rows.reduce(
    (total, row) => total + (row.favoriteCount ?? 0),
    0,
  );
  const displayName = user?.name?.trim() || user?.email?.split("@")[0];
  const firstName = displayName?.split(/\s+/)[0];

  return (
    <div className="member-shell">
      <div className="member-top">
        <div>
          <span className="eyebrow">Hesap</span>
          <h2>{firstName ? `Merhaba, ${firstName}` : "Üye paneli"}</h2>
          <p className="member-meta">
            {user?.isAnonymous
              ? "Misafir hesap"
              : user?.email ?? "E-posta tanımlı değil"}
            {isEditor && <span className="member-role">Editör</span>}
          </p>
        </div>
        <div className="member-actions">
          {user?.isAnonymous ? (
            <a className="button primary" href={loginHref()}>
              Hesaba giriş yap
            </a>
          ) : (
            <a className="button primary" href={href("/ilan-ver/")}>
              + Yeni ilan
            </a>
          )}
          <button
            type="button"
            className="button ghost member-signout"
            onClick={() => void signOut()}
          >
            Çıkış yap
          </button>
        </div>
      </div>

      {user?.isAnonymous && (
        <div className="member-alert info">
          Misafir olarak geziyorsunuz. İlan vermek ve ilanlarınızı kalıcı olarak
          takip etmek için <a href={loginHref()}>hesabınıza giriş yapın</a>.
        </div>
      )}

      {flash && <div className={`member-alert ${flash.tone}`}>{flash.text}</div>}

      <div className="member-stats">
        <div className="member-stat">
          <span>Yayında</span>
          <strong>{approved}</strong>
        </div>
        <div className="member-stat">
          <span>Onay bekleyen</span>
          <strong>{waiting}</strong>
        </div>
        <div className="member-stat">
          <span>Görüntülenme</span>
          <strong>{formatNumber(views)}</strong>
        </div>
        <div className="member-stat">
          <span>Favori</span>
          <strong>{formatNumber(favoritesCount)}</strong>
        </div>
        <div className="member-stat">
          <span>Aktif ilan hakkı</span>
          <strong>
            {quota ? `${quota.used}/${quota.quota}` : "—"}
            {quota && quota.used >= quota.quota && (
              <small>dolu</small>
            )}
          </strong>
        </div>
      </div>

      <div className="member-tabs" role="tablist" aria-label="Üye paneli">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "bildirimler"}
          className="member-tab"
          onClick={() => setTab("bildirimler")}
        >
          Bildirimler
          {unreadCount > 0 ? ` (${unreadCount})` : ""}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "kaydedilenler"}
          className="member-tab"
          onClick={() => setTab("kaydedilenler")}
        >
          Kaydedilen haberler
          {bookmarks && bookmarks.length > 0 ? ` (${bookmarks.length})` : ""}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "favoriler"}
          className="member-tab"
          onClick={() => setTab("favoriler")}
        >
          Favori ilanlar
          {favorites && favorites.length > 0 ? ` (${favorites.length})` : ""}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "takip"}
          className="member-tab"
          onClick={() => setTab("takip")}
        >
          Takip listem
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "katkilar"}
          className="member-tab"
          onClick={() => setTab("katkilar")}
        >
          Katkılarım
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "ilanlarim"}
          className="member-tab"
          onClick={() => setTab("ilanlarim")}
        >
          İlanlarım
        </button>
        {isEditor && (
          <button
            type="button"
            role="tab"
            aria-selected={tab === "moderasyon"}
            className="member-tab"
            onClick={() => setTab("moderasyon")}
          >
            Onay kuyruğu
            {(pending?.length ?? 0) + (pendingContributions?.length ?? 0) > 0
              ? ` (${(pending?.length ?? 0) + (pendingContributions?.length ?? 0)})`
              : ""}
          </button>
        )}
      </div>

      {tab === "bildirimler" ? (
        <Notifications
          items={notifications}
          feed={newsFeed}
          onFlash={setFlash}
        />
      ) : tab === "kaydedilenler" ? (
        <SavedStories bookmarks={bookmarks} onFlash={setFlash} />
      ) : tab === "favoriler" ? (
        <Favorites rows={favorites} />
      ) : tab === "takip" ? (
        <WatchList
          prefs={prefs}
          stats={categoryStats}
          outlets={outlets}
          feed={newsFeed}
          email={user?.email ?? null}
          convexUrl={convexUrl}
          onFlash={setFlash}
        />
      ) : tab === "katkilar" ? (
        <Contributions
          mine={myContributions}
          sectors={categoryStats?.categories.map((item) => item.label) ?? []}
          onFlash={setFlash}
        />
      ) : tab === "moderasyon" && isEditor ? (
        <ModerationQueue
          rows={pending}
          contributions={pendingContributions}
          onFlash={setFlash}
        />
      ) : (
        <section aria-label="İlanlarım">
          {listings === undefined ? (
            <div className="member-card">
              <p className="member-note">İlanlar yükleniyor…</p>
            </div>
          ) : rows.length === 0 ? (
            <div className="member-empty">
              <h2>Henüz ilanınız yok.</h2>
              <p className="member-note">
                Makinenizi fotoğraflarıyla yükleyin; editör onayından sonra
                ilanlar bölümünde yayınlanır.
              </p>
              <div className="member-actions member-actions-center">
                <a
                  className="button primary"
                  href={user?.isAnonymous ? loginHref() : href("/ilan-ver/")}
                >
                  {user?.isAnonymous ? "Hesaba giriş yap" : "İlk ilanı ver"}
                </a>
              </div>
            </div>
          ) : (
            <div className="member-list">
              {rows.map((listing) => (
                <ListingRow
                  key={listing._id}
                  listing={listing}
                  onFlash={setFlash}
                />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

function ListingRow({
  listing,
  onFlash,
}: {
  listing: ManagedListing;
  onFlash: (flash: Flash) => void;
}) {
  const remove = useMutation(api.listings.remove);
  const markSold = useMutation(api.listings.markSold);
  const relist = useMutation(api.listings.relist);
  const [busy, setBusy] = useState<string | null>(null);

  const status = STATUS[listing.status];

  async function run(
    action: string,
    work: () => Promise<unknown>,
    done: string,
  ) {
    setBusy(action);
    try {
      await work();
      onFlash({ tone: "ok", text: done });
    } catch (error) {
      onFlash({
        tone: "err",
        text: errorMessage(error, "İşlem tamamlanamadı, tekrar deneyin."),
      });
    } finally {
      setBusy(null);
    }
  }

  return (
    <article className="member-listing">
      {listing.cover ? (
        <img
          src={listing.cover}
          alt={`${listing.title} kapak fotoğrafı`}
          loading="lazy"
        />
      ) : (
        <div className="member-thumb member-thumb-empty">Foto yok</div>
      )}

      <div className="member-listing-body">
        <div className="member-listing-top">
          <span className={`member-badge ${status.className}`}>
            <span aria-hidden="true">{status.icon}</span>
            {status.label}
          </span>
          <span className="member-inline">
            {formatNumber(listing.views ?? 0)} görüntülenme
          </span>
          <span className="member-inline">
            {formatNumber(listing.favoriteCount ?? 0)} favori
          </span>
          <span className="member-inline">
            {CATEGORY_LABEL[listing.category] ?? listing.category}
          </span>
        </div>

        <h3>{listing.title}</h3>
        <p className="member-meta">
          {listing.sector}
          {listing.city ? ` · ${listing.city}` : ""} ·{" "}
          {formatDate(listing.createdAt)}
        </p>
        <p className="member-price">{formatPrice(listing)}</p>

        {listing.status === "rejected" && listing.rejectionReason && (
          <p className="member-reject">
            Editör notu: {listing.rejectionReason}
          </p>
        )}

        <div className="member-actions member-actions-tight">
          {listing.status === "approved" && (
            <a className="member-btn" href={listingHref(listing)}>
              İlanı gör
            </a>
          )}
          <a
            className="member-btn"
            href={`${href("/ilan-ver/")}?duzenle=${listing._id}`}
          >
            Düzenle
          </a>

          {listing.status !== "sold" && listing.status !== "expired" && (
            <button
              type="button"
              className="member-btn"
              disabled={busy !== null}
              onClick={() =>
                void run(
                  "sold",
                  () => markSold({ listingId: listing._id }),
                  "İlan satıldı olarak işaretlendi.",
                )
              }
            >
              {busy === "sold" ? "Kaydediliyor…" : "Satıldı işaretle"}
            </button>
          )}

          {(listing.status === "sold" || listing.status === "expired") && (
            <button
              type="button"
              className="member-btn"
              disabled={busy !== null}
              onClick={() =>
                void run(
                  "relist",
                  () => relist({ listingId: listing._id }),
                  "İlan yeniden onaya gönderildi.",
                )
              }
            >
              {busy === "relist" ? "Gönderiliyor…" : "Yeniden yayınla"}
            </button>
          )}

          <button
            type="button"
            className="member-btn danger"
            disabled={busy !== null}
            onClick={() => {
              if (!window.confirm("İlan kalıcı olarak silinsin mi?")) return;
              void run(
                "remove",
                () => remove({ listingId: listing._id }),
                "İlan silindi.",
              );
            }}
          >
            {busy === "remove" ? "Siliniyor…" : "Sil"}
          </button>
        </div>
      </div>
    </article>
  );
}

function ModerationQueue({
  rows,
  contributions,
  onFlash,
}: {
  rows: ManagedListing[] | undefined;
  contributions: Contribution[] | undefined;
  onFlash: (flash: Flash) => void;
}) {
  const approve = useMutation(api.listings.approve);
  const reject = useMutation(api.listings.reject);
  const approveContribution = useMutation(api.contributions.approve);
  const rejectContribution = useMutation(api.contributions.reject);
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [contribReasons, setContribReasons] = useState<
    Record<string, string>
  >({});
  const [busy, setBusy] = useState<string | null>(null);

  async function handle(listingId: string, approveIt: boolean) {
    setBusy(`${listingId}:${approveIt ? "ok" : "no"}`);
    try {
      if (approveIt) {
        await approve({ listingId });
        onFlash({ tone: "ok", text: "İlan yayına alındı." });
      } else {
        await reject({
          listingId,
          reason:
            reasons[listingId]?.trim() || "İlan kurallarına uymuyor.",
        });
        onFlash({ tone: "ok", text: "İlan reddedildi." });
      }
    } catch (error) {
      onFlash({
        tone: "err",
        text: errorMessage(error, "İşlem tamamlanamadı, tekrar deneyin."),
      });
    } finally {
      setBusy(null);
    }
  }

  async function handleContribution(
    contributionId: string,
    approveIt: boolean,
  ) {
    setBusy(`k:${contributionId}:${approveIt ? "ok" : "no"}`);
    try {
      if (approveIt) {
        await approveContribution({ contributionId });
        onFlash({
          tone: "ok",
          text: "Katkı onaylandı. Bir sonraki site derlemesinde Okur katkıları sayfasında yayınlanır.",
        });
      } else {
        await rejectContribution({
          contributionId,
          reason:
            contribReasons[contributionId]?.trim() || "Editör uygun görmedi.",
        });
        onFlash({ tone: "ok", text: "Katkı reddedildi." });
      }
    } catch (error) {
      onFlash({
        tone: "err",
        text: errorMessage(error, "İşlem tamamlanamadı, tekrar deneyin."),
      });
    } finally {
      setBusy(null);
    }
  }

  if (rows === undefined || contributions === undefined) {
    return (
      <div className="member-card">
        <p className="member-note">Onay kuyruğu yükleniyor…</p>
      </div>
    );
  }

  if (rows.length === 0 && contributions.length === 0) {
    return (
      <div className="member-empty">
        <h2>Onay bekleyen ilan veya katkı yok.</h2>
        <p className="member-note">
          Yeni ilanlar ve okur katkıları geldiğinde burada listelenir;
          onayladığınız ilan aynı gün, katkı ise bir sonraki site
          derlemesinde yayına girer.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h2>Okur katkıları</h2>
      {contributions.length === 0 ? (
        <p className="member-note">Onay bekleyen okur katkısı yok.</p>
      ) : (
        <div className="member-list">
          {contributions.map((item) => (
            <article key={item._id} className="member-listing">
              <div className="member-listing-body">
                <div className="member-listing-top">
                  <span className="member-badge pending">
                    <span aria-hidden="true">◷</span> Onay bekliyor
                  </span>
                  <span className="member-inline">
                    {item.kind === "haber" ? "Haber önerisi" : "Kaynak önerisi"}
                  </span>
                  {item.sector && (
                    <span className="member-inline">{item.sector}</span>
                  )}
                  <span className="member-inline">
                    {formatDate(item.createdAt)}
                  </span>
                </div>
                <h3>
                  <a href={item.url} target="_blank" rel="noopener noreferrer">
                    {item.title}
                  </a>
                </h3>
                <p className="member-meta">
                  Öneren: {item.userName || item.userEmail || "Üye"}
                  {item.userEmail ? ` (${item.userEmail})` : ""}
                </p>
                {item.note && <p className="member-description">{item.note}</p>}
                <div className="member-moderation">
                  <label className="member-field member-field-inline">
                    <span>Red gerekçesi (isteğe bağlı)</span>
                    <input
                      value={contribReasons[item._id] ?? ""}
                      onChange={(event) =>
                        setContribReasons((current) => ({
                          ...current,
                          [item._id]: event.target.value,
                        }))
                      }
                      placeholder="Kaynak doğrulanamadı, kapsam dışı…"
                    />
                  </label>
                  <div className="member-actions member-actions-tight">
                    <button
                      type="button"
                      className="member-btn approve"
                      disabled={busy !== null}
                      onClick={() => void handleContribution(item._id, true)}
                    >
                      {busy === `k:${item._id}:ok` ? "Onaylanıyor…" : "Onayla"}
                    </button>
                    <button
                      type="button"
                      className="member-btn danger"
                      disabled={busy !== null}
                      onClick={() => void handleContribution(item._id, false)}
                    >
                      {busy === `k:${item._id}:no` ? "Reddediliyor…" : "Reddet"}
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <h2>İlanlar</h2>
      {rows.length === 0 ? (
        <p className="member-note">Onay bekleyen ilan yok.</p>
      ) : (
        <div className="member-list">
          {rows.map((listing) => (
        <article key={listing._id} className="member-listing moderation">
          {listing.cover ? (
            <img
              src={listing.cover}
              alt={`${listing.title} kapak fotoğrafı`}
              loading="lazy"
            />
          ) : (
            <div className="member-thumb member-thumb-empty">Foto yok</div>
          )}

          <div className="member-listing-body">
            <div className="member-listing-top">
              <span className="member-badge pending">
                <span aria-hidden="true">◷</span> Onay bekliyor
              </span>
              <span className="member-inline">
                {CATEGORY_LABEL[listing.category] ?? listing.category}
              </span>
              <span className="member-inline">{formatDate(listing.createdAt)}</span>
            </div>

            <h3>{listing.title}</h3>
            <p className="member-meta">
              {listing.sector}
              {listing.city ? ` · ${listing.city}` : ""} ·{" "}
              {listing.contactName} · {listing.contactPhone}
            </p>
            <p className="member-description">{listing.description}</p>

            <div className="member-moderation">
              <label className="member-field member-field-inline">
                <span>Red gerekçesi (isteğe bağlı)</span>
                <input
                  value={reasons[listing._id] ?? ""}
                  onChange={(event) =>
                    setReasons((current) => ({
                      ...current,
                      [listing._id]: event.target.value,
                    }))
                  }
                  placeholder="Eksik künye, uygunsuz fotoğraf…"
                />
              </label>
              <div className="member-actions member-actions-tight">
                <button
                  type="button"
                  className="member-btn approve"
                  disabled={busy !== null}
                  onClick={() => void handle(listing._id, true)}
                >
                  {busy === `${listing._id}:ok` ? "Onaylanıyor…" : "Onayla"}
                </button>
                <button
                  type="button"
                  className="member-btn danger"
                  disabled={busy !== null}
                  onClick={() => void handle(listing._id, false)}
                >
                  {busy === `${listing._id}:no` ? "Reddediliyor…" : "Reddet"}
                </button>
              </div>
            </div>
          </div>
        </article>
          ))}
        </div>
      )}
    </div>
  );
}

/** Üyenin haber sayfalarında kaydettiği haberler. */
function SavedStories({
  bookmarks,
  onFlash,
}: {
  bookmarks: NewsArticle[] | undefined;
  onFlash: (flash: Flash) => void;
}) {
  const toggleBookmark = useMutation(api.news.toggleBookmark);
  const updateBookmark = useMutation(api.news.updateBookmark);
  const [busy, setBusy] = useState<string | null>(null);
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState<string | null>(null);
  const [folder, setFolder] = useState("");
  const [note, setNote] = useState("");

  const folders = [
    ...new Set(
      (bookmarks ?? [])
        .map((article) => article.folder)
        .filter((value): value is string => Boolean(value)),
    ),
  ].sort((a, b) => a.localeCompare(b, "tr"));
  const folderCounts = new Map<string, number>();
  for (const article of bookmarks ?? []) {
    if (article.folder) {
      folderCounts.set(
        article.folder,
        (folderCounts.get(article.folder) ?? 0) + 1,
      );
    }
  }
  const unfiled = (bookmarks ?? []).filter((article) => !article.folder).length;

  async function remove(article: NewsArticle) {
    setBusy(article._id);
    try {
      await toggleBookmark({ articleId: article._id });
      onFlash({ tone: "ok", text: "Haber kaydedilenlerden çıkarıldı." });
    } catch (error) {
      onFlash({
        tone: "err",
        text: errorMessage(error, "İşlem tamamlanamadı, tekrar deneyin."),
      });
    } finally {
      setBusy(null);
    }
  }

  function startEdit(article: NewsArticle) {
    setEditing(article._id);
    setFolder(article.folder ?? "");
    setNote(article.note ?? "");
  }

  async function save(article: NewsArticle) {
    setBusy(article._id);
    try {
      await updateBookmark({
        articleId: article._id,
        folder,
        note,
      });
      onFlash({
        tone: "ok",
        text: folder.trim()
          ? `Haber “${folder.trim()}” klasörüne kaydedildi.`
          : "Haber klasörsüz olarak güncellendi.",
      });
      setEditing(null);
    } catch (error) {
      onFlash({
        tone: "err",
        text: errorMessage(error, "Kayıt güncellenemedi, tekrar deneyin."),
      });
    } finally {
      setBusy(null);
    }
  }

  if (bookmarks === undefined) {
    return (
      <div className="member-card">
        <p className="member-note">Kaydedilen haberler yükleniyor…</p>
      </div>
    );
  }

  if (bookmarks.length === 0) {
    return (
      <div className="member-empty">
        <h2>Henüz kaydedilmiş haber yok.</h2>
        <p className="member-note">
          Haber sayfalarındaki “Kaydet” düğmesiyle ilginizi çeken haberleri
          burada toplayın. Kaydettiğiniz haberler hesabınıza bağlı kalır.
        </p>
        <div className="member-actions member-actions-center">
          <a className="button primary" href={href("/haberler/")}>
            Haberleri keşfet
          </a>
        </div>
      </div>
    );
  }

  const visible = bookmarks.filter((article) =>
    filter === "all"
      ? true
      : filter === "__none__"
        ? !article.folder
        : article.folder === filter,
  );

  return (
    <>
      <div className="saved-folders" role="group" aria-label="Klasörler">
        <button
          type="button"
          className={`saved-folder-chip${filter === "all" ? " active" : ""}`}
          aria-pressed={filter === "all"}
          onClick={() => setFilter("all")}
        >
          Tümü · {bookmarks.length}
        </button>
        {folders.map((name) => (
          <button
            key={name}
            type="button"
            className={`saved-folder-chip${filter === name ? " active" : ""}`}
            aria-pressed={filter === name}
            onClick={() => setFilter(name)}
          >
            {name} · {folderCounts.get(name) ?? 0}
          </button>
        ))}
        {unfiled > 0 && (
          <button
            type="button"
            className={`saved-folder-chip${filter === "__none__" ? " active" : ""}`}
            aria-pressed={filter === "__none__"}
            onClick={() => setFilter("__none__")}
          >
            Klasörsüz · {unfiled}
          </button>
        )}
      </div>
      <datalist id="saved-folders-site">
        {folders.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>
      {visible.length === 0 ? (
        <div className="member-empty">
          <p className="member-note">Bu klasörde kayıtlı haber yok.</p>
        </div>
      ) : (
        <section aria-label="Kaydedilen haberler" className="member-list">
          {visible.map((article) => (
            <article key={article._id} className="member-listing saved-story">
              <div className="member-listing-body">
                <div className="member-listing-top">
                  <span className="member-badge approved">
                    {article.category}
                  </span>
                  {article.folder && (
                    <span className="member-badge saved-folder">
                      {article.folder}
                    </span>
                  )}
                  <span className="member-inline">{article.source}</span>
                  <span className="member-inline">
                    {formatDate(article.publishedAt)}
                  </span>
                  <span className="member-inline">
                    {article.readingMinutes} dk okuma
                  </span>
                </div>
                <h3>
                  <a href={href(`/haberler/${article.slug}/`)}>
                    {article.title}
                  </a>
                </h3>
                <p className="member-note">{article.summary}</p>
                {article.note && (
                  <p className="saved-note-text">Not: {article.note}</p>
                )}
                <div className="member-actions member-actions-tight">
                  <a
                    className="member-btn"
                    href={href(`/haberler/${article.slug}/`)}
                  >
                    Haberi aç
                  </a>
                  <button
                    type="button"
                    className="member-btn"
                    onClick={() =>
                      editing === article._id
                        ? setEditing(null)
                        : startEdit(article)
                    }
                  >
                    {editing === article._id ? "Kapat" : "Klasör / not"}
                  </button>
                  <button
                    type="button"
                    className="member-btn danger"
                    disabled={busy !== null}
                    onClick={() => void remove(article)}
                  >
                    {busy === article._id ? "Çıkarılıyor…" : "Kayıttan çıkar"}
                  </button>
                </div>
                {editing === article._id && (
                  <div className="saved-edit">
                    <label className="member-field">
                      <span>Klasör</span>
                      <input
                        list="saved-folders-site"
                        value={folder}
                        maxLength={40}
                        placeholder="ör. Takip ettiklerim"
                        onChange={(event) => setFolder(event.target.value)}
                      />
                    </label>
                    <label className="member-field">
                      <span>Not</span>
                      <input
                        value={note}
                        maxLength={500}
                        placeholder="Kısa not (isteğe bağlı)"
                        onChange={(event) => setNote(event.target.value)}
                      />
                    </label>
                    <div className="member-actions member-actions-tight">
                      <button
                        type="button"
                        className="member-btn approve"
                        disabled={busy !== null}
                        onClick={() => void save(article)}
                      >
                        {busy === article._id ? "Kaydediliyor…" : "Kaydet"}
                      </button>
                      <button
                        type="button"
                        className="member-btn"
                        onClick={() => setEditing(null)}
                      >
                        Vazgeç
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </article>
          ))}
        </section>
      )}
    </>
  );
}

/** Üyenin favorilediği ilanlar. */
function Favorites({ rows }: { rows: ManagedListing[] | undefined }) {
  if (rows === undefined) {
    return (
      <div className="member-card">
        <p className="member-note">Favori ilanlar yükleniyor…</p>
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="member-empty">
        <h2>Henüz favori ilan yok.</h2>
        <p className="member-note">
          İlan sayfalarındaki “Favorilere ekle” düğmesiyle ilgilendiğiniz
          ilanları burada toplayın.
        </p>
        <div className="member-actions member-actions-center">
          <a className="button primary" href={href("/ilanlar/")}>
            İlanlara göz at
          </a>
        </div>
      </div>
    );
  }

  return (
    <section aria-label="Favori ilanlar" className="member-list">
      {rows.map((listing) => (
        <article key={listing._id} className="member-listing">
          {listing.cover ? (
            <img
              src={listing.cover}
              alt={`${listing.title} kapak fotoğrafı`}
              loading="lazy"
            />
          ) : (
            <div className="member-thumb member-thumb-empty">Foto yok</div>
          )}
          <div className="member-listing-body">
            <div className="member-listing-top">
              <span className="member-badge approved">
                {CATEGORY_LABEL[listing.category] ?? listing.category}
              </span>
              <span className="member-inline">
                {formatNumber(listing.favoriteCount ?? 0)} favori
              </span>
              <span className="member-inline">
                {formatDate(listing.createdAt)}
              </span>
            </div>
            <h3>{listing.title}</h3>
            <p className="member-meta">
              {listing.sector}
              {listing.city ? ` · ${listing.city}` : ""}
            </p>
            <p className="member-price">{formatPrice(listing)}</p>
            <div className="member-actions member-actions-tight">
              <a className="member-btn" href={listingHref(listing)}>
                İlanı gör
              </a>
            </div>
          </div>
        </article>
      ))}
    </section>
  );
}

type FairInfo = {
  filtered: boolean;
  totalMatched: number;
  upcoming: {
    key: string;
    name: string;
    start: string;
    end: string | null;
    dateLabel: string | null;
    city: string;
    country: string;
    sector: string;
    daysUntil: number;
  }[];
};

/** Üyenin takip ettiği alanlar ve bu alanlardan son haberler. */
function WatchList({
  prefs,
  stats,
  outlets,
  feed,
  email,
  convexUrl,
  onFlash,
}: {
  prefs: WatchPrefs | undefined;
  stats: CategoryStats | undefined;
  outlets: { name: string; published: number }[] | undefined;
  feed: NewsArticle[] | undefined;
  email: string | null;
  convexUrl: string;
  onFlash: (flash: Flash) => void;
}) {
  const savePrefs = useMutation(api.news.savePrefs);
  const sendDigestNow = useAction(api.digest.sendMine);
  const sendFairNow = useAction(api.fairs.sendFairTest);
  const rssInfo = useQuery(api.rss.myRss) as
    | { token: string | null; url: string | null }
    | undefined;
  const ensureRss = useMutation(api.rss.ensureRssToken);
  const rotateRss = useMutation(api.rss.rotateRssToken);
  const [rssBusy, setRssBusy] = useState<null | "create" | "rotate">(null);
  const [rssCopied, setRssCopied] = useState(false);
  const [rssMsg, setRssMsg] = useState<{
    tone: "ok" | "err";
    text: string;
  } | null>(null);

  const rssSiteBase = convexUrl
    .replace(/\.convex\.cloud\/?$/i, ".convex.site")
    .replace(/\/$/, "");
  const rssUrl =
    rssInfo?.url ||
    (rssInfo?.token
      ? `${rssSiteBase}/rss/${rssInfo.token}.xml`
      : null);
  const fairInfo = useQuery(api.fairs.upcomingForMe, { limit: 5 }) as
    | FairInfo
    | undefined;
  const [busy, setBusy] = useState<string | null>(null);
  const [emailBusy, setEmailBusy] = useState<
    null | "toggle" | "send" | "fair-toggle" | "fair-lead" | "fair-send"
  >(null);

  if (prefs === undefined || stats === undefined) {
    return (
      <div className="member-card">
        <p className="member-note">Takip listesi yükleniyor…</p>
      </div>
    );
  }

  const selected = prefs.categories;
  const selectedSources = prefs.sources ?? [];
  const followsAll = selected.length === 0 && selectedSources.length === 0;

  async function toggle(label: string) {
    if (!prefs) return;
    const next = selected.includes(label)
      ? selected.filter((item) => item !== label)
      : [...selected, label];
    setBusy(label);
    try {
      await savePrefs({
        pushEnabled: prefs.pushEnabled,
        breakingOnly: prefs.breakingOnly,
        digest: prefs.digest,
        quietStart: prefs.quietStart,
        quietEnd: prefs.quietEnd,
        categories: next,
        sources: selectedSources,
        emailWeekly: prefs.emailWeekly ?? false,
        fairReminders: prefs.fairReminders ?? false,
        fairLeadDays: prefs.fairLeadDays ?? 7,
      });
      onFlash({
        tone: "ok",
        text:
          next.length === 0
            ? "Takip listesi boşaltıldı; tüm alanlar takip ediliyor."
            : next.includes(label)
              ? `${label} takip listenize eklendi.`
              : `${label} takip listenizden çıkarıldı.`,
      });
    } catch (error) {
      onFlash({
        tone: "err",
        text: errorMessage(error, "Takip listesi güncellenemedi, tekrar deneyin."),
      });
    } finally {
      setBusy(null);
    }
  }

  async function toggleSource(name: string) {
    if (!prefs) return;
    const next = selectedSources.includes(name)
      ? selectedSources.filter((item) => item !== name)
      : [...selectedSources, name];
    setBusy(`kaynak:${name}`);
    try {
      await savePrefs({
        pushEnabled: prefs.pushEnabled,
        breakingOnly: prefs.breakingOnly,
        digest: prefs.digest,
        quietStart: prefs.quietStart,
        quietEnd: prefs.quietEnd,
        categories: selected,
        sources: next,
        emailWeekly: prefs.emailWeekly ?? false,
        fairReminders: prefs.fairReminders ?? false,
        fairLeadDays: prefs.fairLeadDays ?? 7,
      });
      onFlash({
        tone: "ok",
        text: next.includes(name)
          ? `${name} kaynak takibinize eklendi.`
          : `${name} kaynak takibinizden çıkarıldı.`,
      });
    } catch (error) {
      onFlash({
        tone: "err",
        text: errorMessage(error, "Kaynak takibi güncellenemedi, tekrar deneyin."),
      });
    } finally {
      setBusy(null);
    }
  }

  async function toggleEmail() {
    if (!prefs) return;
    setEmailBusy("toggle");
    try {
      const next = !(prefs.emailWeekly ?? false);
      await savePrefs({
        pushEnabled: prefs.pushEnabled,
        breakingOnly: prefs.breakingOnly,
        digest: prefs.digest,
        quietStart: prefs.quietStart,
        quietEnd: prefs.quietEnd,
        categories: selected,
        sources: selectedSources,
        emailWeekly: next,
        fairReminders: prefs.fairReminders ?? false,
        fairLeadDays: prefs.fairLeadDays ?? 7,
      });
      onFlash({
        tone: "ok",
        text: next
          ? "Haftalık özet e-postası açıldı."
          : "Haftalık özet e-postası kapatıldı.",
      });
    } catch (error) {
      onFlash({
        tone: "err",
        text: errorMessage(error, "Tercih kaydedilemedi, tekrar deneyin."),
      });
    } finally {
      setEmailBusy(null);
    }
  }

  async function sendMine() {
    setEmailBusy("send");
    try {
      const result = (await sendDigestNow({})) as {
        sent: boolean;
        count: number;
      };
      onFlash({
        tone: "ok",
        text: result.sent
          ? `Haftalık özet ${result.count} haberle e-postanıza gönderildi.`
          : "Takip listenizde henüz haber yok; özet gönderilmedi.",
      });
    } catch (error) {
      onFlash({
        tone: "err",
        text: errorMessage(error, "Özet e-postası gönderilemedi, tekrar deneyin."),
      });
    } finally {
      setEmailBusy(null);
    }
  }

  async function toggleFairReminders() {
    if (!prefs) return;
    setEmailBusy("fair-toggle");
    try {
      const next = !(prefs.fairReminders ?? false);
      await savePrefs({
        pushEnabled: prefs.pushEnabled,
        breakingOnly: prefs.breakingOnly,
        digest: prefs.digest,
        quietStart: prefs.quietStart,
        quietEnd: prefs.quietEnd,
        categories: selected,
        sources: selectedSources,
        emailWeekly: prefs.emailWeekly ?? false,
        fairReminders: next,
        fairLeadDays: prefs.fairLeadDays ?? 7,
      });
      onFlash({
        tone: "ok",
        text: next
          ? "Fuar hatırlatmaları açıldı. Takip listenizdeki sektörlerin fuarları başlamadan önce e-posta ve bildirimle haber verilir."
          : "Fuar hatırlatmaları kapatıldı.",
      });
    } catch (error) {
      onFlash({
        tone: "err",
        text: errorMessage(error, "Fuar hatırlatması kaydedilemedi, tekrar deneyin."),
      });
    } finally {
      setEmailBusy(null);
    }
  }

  async function changeFairLead(value: string) {
    if (!prefs) return;
    const days = Number(value);
    setEmailBusy("fair-lead");
    try {
      await savePrefs({
        pushEnabled: prefs.pushEnabled,
        breakingOnly: prefs.breakingOnly,
        digest: prefs.digest,
        quietStart: prefs.quietStart,
        quietEnd: prefs.quietEnd,
        categories: selected,
        sources: selectedSources,
        emailWeekly: prefs.emailWeekly ?? false,
        fairReminders: prefs.fairReminders ?? false,
        fairLeadDays: days,
      });
      onFlash({
        tone: "ok",
        text: `Fuar hatırlatması, fuar başlamadan ${days} gün önce gönderilecek.`,
      });
    } catch (error) {
      onFlash({
        tone: "err",
        text: errorMessage(error, "Tercih kaydedilemedi, tekrar deneyin."),
      });
    } finally {
      setEmailBusy(null);
    }
  }

  async function sendFair() {
    setEmailBusy("fair-send");
    try {
      const result = (await sendFairNow({})) as {
        sent: boolean;
        fairName: string;
        sample: boolean;
      };
      onFlash({
        tone: "ok",
        text: result.sample
          ? `Takip listenizdeki sektörlerde yaklaşan fuar yok. Örnek hatırlatma "${result.fairName}" için e-postanıza gönderildi.`
          : `"${result.fairName}" için fuar hatırlatması e-postanıza gönderildi.`,
      });
    } catch (error) {
      onFlash({
        tone: "err",
        text: errorMessage(error, "Fuar hatırlatması gönderilemedi, tekrar deneyin."),
      });
    } finally {
      setEmailBusy(null);
    }
  }

  async function createRss() {
    setRssBusy("create");
    setRssMsg(null);
    try {
      await ensureRss({});
      setRssCopied(false);
      setRssMsg({
        tone: "ok",
        text: "Kişisel RSS bağlantınız oluşturuldu. Adresi kopyalayıp RSS okuyucunuza ekleyin.",
      });
      onFlash({
        tone: "ok",
        text: "Kişisel RSS bağlantınız oluşturuldu.",
      });
    } catch (error) {
      const text = errorMessage(
        error,
        "RSS bağlantısı oluşturulamadı. Bağlantınız oluşmadı; tekrar deneyin.",
      );
      setRssMsg({ tone: "err", text });
      onFlash({ tone: "err", text });
    } finally {
      setRssBusy(null);
    }
  }

  async function rotateRssToken() {
    if (
      !window.confirm(
        "Bağlantı yenilenince eski adres çalışmaz. Devam edilsin mi?",
      )
    ) {
      return;
    }
    setRssBusy("rotate");
    setRssMsg(null);
    try {
      await rotateRss({});
      setRssCopied(false);
      setRssMsg({
        tone: "ok",
        text: "RSS bağlantınız yenilendi. Eski adres artık çalışmaz; yeni adresi kopyalayın.",
      });
      onFlash({
        tone: "ok",
        text: "RSS bağlantınız yenilendi. Eski adres artık çalışmaz.",
      });
    } catch (error) {
      const text = errorMessage(
        error,
        "RSS bağlantısı yenilenemedi. Mevcut bağlantınız değişmedi; tekrar deneyin.",
      );
      setRssMsg({ tone: "err", text });
      onFlash({ tone: "err", text });
    } finally {
      setRssBusy(null);
    }
  }

  async function copyRss() {
    if (!rssUrl) return;
    setRssMsg(null);
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("pano yok");
      }
      await navigator.clipboard.writeText(rssUrl);
      setRssCopied(true);
      setRssMsg({ tone: "ok", text: "RSS bağlantısı kopyalandı." });
      onFlash({ tone: "ok", text: "RSS bağlantısı kopyalandı." });
    } catch {
      // Pano izni yoksa veya tarayıcı desteklemiyorsa adresi seçip uyar.
      setRssCopied(false);
      const input = document.getElementById("rss-url") as HTMLInputElement | null;
      input?.focus();
      input?.select();
      const text =
        "Bağlantı kopyalanamadı. Adres seçildi; Ctrl+C (veya Kopyala) ile kopyalayın.";
      setRssMsg({ tone: "err", text });
      onFlash({ tone: "err", text });
    }
  }

  const followed =
    feed?.filter(
      (article) =>
        (selected.length === 0 || selected.includes(article.category)) &&
        (selectedSources.length === 0 ||
          selectedSources.includes(article.source)),
    ) ?? [];

  return (
    <div className="watch-grid">
      <div className="member-card">
        <h2>Takip listem</h2>
        <p className="member-note">
          İlgi alanlarınızı ve kaynakları seçin. Seçtiğiniz alanların ve
          kaynakların son haberleri yanda listelenir. Hiçbir seçim yoksa tüm
          alanlar ve tüm kaynaklar takip edilir.
        </p>
        <div className="watch-options">
          {stats.categories.map((item) => {
            const checked = selected.includes(item.label);
            return (
              <label
                key={item.label}
                className={`watch-option${checked ? " active" : ""}`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={busy !== null}
                  onChange={() => void toggle(item.label)}
                />
                <span>
                  {item.label}
                  <small>{item.count} haber</small>
                </span>
              </label>
            );
          })}
        </div>
        <h3 className="watch-subtitle">Kaynaklardan takip</h3>
        <p className="member-note">
          Haberleri belirli kaynaklardan takip etmek için seçin. Hiçbiri
          seçili değilse tüm kaynaklar listelenir.
        </p>
        {outlets === undefined ? (
          <p className="member-note">Kaynaklar yükleniyor…</p>
        ) : outlets.length === 0 ? (
          <p className="member-note">Henüz kaynaklı haber yok.</p>
        ) : (
          <div className="watch-options watch-sources">
            {outlets.map((item) => {
              const checked = selectedSources.includes(item.name);
              return (
                <label
                  key={item.name}
                  className={`watch-option${checked ? " active" : ""}`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={busy !== null}
                    onChange={() => void toggleSource(item.name)}
                  />
                  <span>
                    {item.name}
                    <small>{item.published} haber</small>
                  </span>
                </label>
              );
            })}
          </div>
        )}
        <div className="watch-email">
          <label
            className={`watch-option${prefs.emailWeekly ? " active" : ""}`}
          >
            <input
              type="checkbox"
              checked={Boolean(prefs.emailWeekly)}
              disabled={emailBusy !== null}
              onChange={() => void toggleEmail()}
            />
            <span>
              Haftalık özet e-postası
              <small>
                Her pazartesi takip listenizdeki alanların özeti e-postanıza
                gelir{email ? ` (${email})` : ""}.
              </small>
            </span>
          </label>
          <button
            type="button"
            className="member-btn"
            disabled={emailBusy !== null || !email}
            onClick={() => void sendMine()}
          >
            {emailBusy === "send" ? "Gönderiliyor…" : "Özeti şimdi bana gönder"}
          </button>
        </div>
        <div className="watch-fair">
          <h3 className="watch-subtitle">Fuar hatırlatmaları</h3>
          <p className="member-note">
            Takip listenizdeki sektörlerin fuarları başlamadan önce e-posta
            ve bildirimle hatırlatılır. Bildirim, bu sayfadaki Bildirimler
            sekmesinde ve başlıktaki zilde görünür.
          </p>
          <div className="watch-email">
            <label
              className={`watch-option${prefs.fairReminders ? " active" : ""}`}
            >
              <input
                type="checkbox"
                checked={Boolean(prefs.fairReminders)}
                disabled={emailBusy !== null}
                onChange={() => void toggleFairReminders()}
              />
              <span>
                Fuar hatırlatması al
                <small>
                  {selected.length === 0
                    ? "Tüm sektörlerdeki fuarlar"
                    : `Takip listeniz: ${selected.join(", ")}`}
                  {email ? ` · E-posta: ${email}` : ""}
                </small>
              </span>
            </label>
            <label className="watch-lead">
              <span>Ne zaman hatırlatılsın?</span>
              <select
                value={prefs.fairLeadDays ?? 7}
                disabled={emailBusy !== null}
                onChange={(event) => void changeFairLead(event.target.value)}
              >
                <option value={3}>3 gün önce</option>
                <option value={7}>7 gün önce</option>
                <option value={14}>14 gün önce</option>
                <option value={30}>30 gün önce</option>
              </select>
            </label>
          </div>
          {fairInfo === undefined ? (
            <p className="member-note">Yaklaşan fuarlar yükleniyor…</p>
          ) : fairInfo.upcoming.length === 0 ? (
            <p className="member-note">
              Takip listenizdeki sektörlerde yaklaşan fuar yok.{" "}
              <a href={href("/fuar-takvimi/")}>Fuar takvimine</a> göz atın.
            </p>
          ) : (
            <>
              <p className="member-note">
                {fairInfo.filtered
                  ? "Takip listenize göre yaklaşan fuarlar:"
                  : "Tüm sektörlerden yaklaşan fuarlar:"}
              </p>
              <ul className="watch-fairs">
                {fairInfo.upcoming.map((fair) => (
                  <li key={fair.key}>
                    <strong>{fair.name}</strong>
                    <span>
                      {fair.dateLabel ||
                        formatDate(
                          Date.parse(`${fair.start}T00:00:00Z`),
                        )}{" "}
                      · {fair.city}, {fair.country} · {fair.sector}
                      {fair.daysUntil <= 0
                        ? " · Bugün başlıyor"
                        : ` · ${fair.daysUntil} gün sonra`}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
          <div className="member-actions member-actions-tight">
            <button
              type="button"
              className="member-btn"
              disabled={emailBusy !== null || !email}
              onClick={() => void sendFair()}
            >
              {emailBusy === "fair-send"
                ? "Gönderiliyor…"
                : "Hatırlatmayı şimdi bana gönder"}
            </button>
            <a className="member-btn" href={href("/fuar-takvimi/")}>
              Fuar takvimi
            </a>
          </div>
        </div>
        <div className="watch-fair">
          <h3 className="watch-subtitle">Kişisel RSS bağlantısı</h3>
          <p className="member-note">
            Takip listenize uyan haberleri kendi RSS okuyucunuzda izleyin.
            Adresi kopyalayıp Feedly, Inoreader veya benzeri bir uygulamaya
            ekleyin. Bağlantı size özeldir; paylaşmayın.
          </p>
          {rssInfo === undefined ? (
            <p className="member-note">RSS bilgisi yükleniyor…</p>
          ) : rssUrl ? (
            <div className="rss-box">
              <input
                id="rss-url"
                className="rss-url"
                readOnly
                value={rssUrl}
                aria-label="Kişisel RSS bağlantısı"
                onFocus={(event) => event.currentTarget.select()}
              />
              <div className="member-actions member-actions-tight">
                <button
                  type="button"
                  className="member-btn approve"
                  onClick={() => void copyRss()}
                >
                  {rssCopied ? "Kopyalandı ✓" : "Kopyala"}
                </button>
                <button
                  type="button"
                  className="member-btn"
                  disabled={rssBusy !== null}
                  onClick={() => void rotateRssToken()}
                >
                  {rssBusy === "rotate" ? "Yenileniyor…" : "Yenile"}
                </button>
                <a
                  className="member-btn"
                  href={rssUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Önizle
                </a>
              </div>
            </div>
          ) : (
            <div className="member-actions member-actions-tight">
              <button
                type="button"
                className="member-btn approve"
                disabled={rssBusy !== null}
                onClick={() => void createRss()}
              >
                {rssBusy === "create"
                  ? "Oluşturuluyor…"
                  : "RSS bağlantımı oluştur"}
              </button>
            </div>
          )}
          <p className="member-fine">
            Bağlantı, takip listenizdeki alan ve kaynaklara göre süzülür;
            hiçbir seçim yoksa tüm haberler gelir. Takip listenizi
            değiştirdiğinizde besleme kendiliğinden güncellenir. "Yenile"
            derseniz eski adres çalışmaz.
          </p>
          {rssMsg && (
            <p
              className={`rss-msg ${rssMsg.tone}`}
              role="status"
              aria-live="polite"
            >
              {rssMsg.text}
            </p>
          )}
        </div>
        <p className="member-fine">
          Seçimleriniz hesabınıza kaydedilir; aynı hesap Android uygulamasında
          da geçerlidir. Üye olmadan yalnız e-posta ile abone olmak isteyenler <a href={href("/haber-aboneligi/")}>haber aboneliği sayfasını</a> kullanabilir.
        </p>
      </div>

      <div className="member-card">
        <h2>
          {followsAll
            ? "Tüm alanlardan ve kaynaklardan son haberler"
            : "Takip listemden son haberler"}
        </h2>
        {followed.length === 0 ? (
          <p className="member-note">
            {feed === undefined
              ? "Haberler yükleniyor…"
              : "Bu alanlarda henüz haber yok."}
          </p>
        ) : (
          <ul className="watch-feed">
            {followed.slice(0, 8).map((article) => (
              <li key={article._id}>
                <a href={href(`/haberler/${article.slug}/`)}>
                  {article.title}
                </a>
                <span>
                  {article.category} · {formatDate(article.publishedAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
        <div className="member-actions member-actions-tight">
          <a className="member-btn" href={href("/haberler/")}>
            Tüm haberler
          </a>
        </div>
      </div>
    </div>
  );
}

/** Üye katkıları: haber veya kaynak önerisi formu ve kendi katkılarının durumu. */
function Contributions({
  mine,
  sectors,
  onFlash,
}: {
  mine: Contribution[] | undefined;
  sectors: string[];
  onFlash: (flash: Flash) => void;
}) {
  const submit = useMutation(api.contributions.submit);
  const [kind, setKind] = useState<"haber" | "kaynak">("haber");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [sector, setSector] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      await submit({
        kind,
        title: title.trim(),
        url: url.trim(),
        ...(sector ? { sector } : {}),
        ...(note.trim() ? { note: note.trim() } : {}),
      });
      setTitle("");
      setUrl("");
      setSector("");
      setNote("");
      onFlash({
        tone: "ok",
        text: "Katkınız editör onayına gönderildi. Sonuç bildirim kutunuza yazılır; onaylanan katkı Okur katkıları sayfasında yayınlanır.",
      });
    } catch (error) {
      onFlash({
        tone: "err",
        text: errorMessage(error, "Katkı gönderilemedi, tekrar deneyin."),
      });
    } finally {
      setBusy(false);
    }
  }

  const statusLabel: Record<Contribution["status"], string> = {
    pending: "Onay bekliyor",
    approved: "Yayında",
    rejected: "Reddedildi",
  };

  return (
    <div className="member-card">
      <h2>Haber veya kaynak öner</h2>
      <p className="member-note">
        İlgili bir haber ya da güvenilir bir kaynak mı buldunuz? Bağlantıyı
        gönderin; editör inceler. Onaylanan katkılar{" "}
        <a href={href("/katkilar/")}>Okur katkıları</a> sayfasında yayınlanır.
      </p>
      <form className="member-form" onSubmit={handleSubmit}>
        <div className="member-form-grid">
          <label className="member-field">
            <span>Katkı türü</span>
            <select
              value={kind}
              onChange={(event) =>
                setKind(event.target.value as "haber" | "kaynak")
              }
            >
              <option value="haber">Haber önerisi</option>
              <option value="kaynak">Kaynak önerisi</option>
            </select>
          </label>
          <label className="member-field">
            <span>Alan (isteğe bağlı)</span>
            <select
              value={sector}
              onChange={(event) => setSector(event.target.value)}
            >
              <option value="">Seçiniz</option>
              {sectors.map((label) => (
                <option key={label} value={label}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="member-field">
          <span>{kind === "haber" ? "Haber başlığı" : "Kaynak adı"}</span>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            minLength={5}
            maxLength={140}
            required
            placeholder={
              kind === "haber"
                ? "Örn. XCMG bataryalı kamyonunu tanıttı"
                : "Örn. Maden Teknolojileri Dergisi"
            }
          />
        </label>
        <label className="member-field">
          <span>Bağlantı (http:// veya https://)</span>
          <input
            type="url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            required
            placeholder="https://…"
          />
        </label>
        <label className="member-field">
          <span>Not (isteğe bağlı)</span>
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={4}
            maxLength={600}
            placeholder="Neden önermek istiyorsunuz? Kısa bir açıklama yazın."
          />
        </label>
        <button className="button primary" type="submit" disabled={busy}>
          {busy ? "Gönderiliyor…" : "Katkıyı gönder"}
        </button>
      </form>

      <h3 className="watch-subtitle">Katkılarım</h3>
      {mine === undefined ? (
        <p className="member-note">Katkılarınız yükleniyor…</p>
      ) : mine.length === 0 ? (
        <p className="member-note">Henüz katkı göndermediniz.</p>
      ) : (
        <div className="member-list">
          {mine.map((item) => (
            <article key={item._id} className="member-listing">
              <div className="member-listing-body">
                <div className="member-listing-top">
                  <span
                    className={`member-badge ${
                      item.status === "approved"
                        ? "approved"
                        : item.status === "rejected"
                          ? "rejected"
                          : "pending"
                    }`}
                  >
                    {statusLabel[item.status]}
                  </span>
                  <span className="member-inline">
                    {item.kind === "haber" ? "Haber önerisi" : "Kaynak önerisi"}
                  </span>
                  {item.sector && (
                    <span className="member-inline">{item.sector}</span>
                  )}
                  <span className="member-inline">
                    {formatDate(item.createdAt)}
                  </span>
                </div>
                <h3>
                  <a href={item.url} target="_blank" rel="noopener noreferrer">
                    {item.title}
                  </a>
                </h3>
                {item.note && <p className="member-note">{item.note}</p>}
                {item.status === "rejected" && item.rejectionReason && (
                  <p className="member-note">
                    Gerekçe: {item.rejectionReason}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

/** Üyeye gelen son dakika ve sistem bildirimleri. */
function Notifications({
  items,
  feed,
  onFlash,
}: {
  items: NotificationItem[] | undefined;
  feed: NewsArticle[] | undefined;
  onFlash: (flash: Flash) => void;
}) {
  const markRead = useMutation(api.news.markNotificationRead);
  const markAll = useMutation(api.news.markAllNotificationsRead);
  const [busy, setBusy] = useState<string | null>(null);

  if (items === undefined) {
    return (
      <div className="member-card">
        <p className="member-note">Bildirimler yükleniyor…</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="member-empty">
        <h2>Henüz bildiriminiz yok.</h2>
        <p className="member-note">
          Editör son dakika haberi gönderdiğinde burada görünür ve sayfa
          başlığındaki zil okunmamış sayısını gösterir.
        </p>
      </div>
    );
  }

  const slugById = new Map<string, string>();
  for (const article of feed ?? []) slugById.set(article._id, article.slug);
  const unread = items.filter((item) => !item.readAt).length;

  async function markOne(notificationId: string) {
    setBusy(notificationId);
    try {
      await markRead({ notificationId });
    } catch (error) {
      onFlash({
        tone: "err",
        text: errorMessage(error, "Bildirim güncellenemedi, tekrar deneyin."),
      });
    } finally {
      setBusy(null);
    }
  }

  async function markEverything() {
    setBusy("all");
    try {
      const count = (await markAll({})) as number;
      onFlash({
        tone: "ok",
        text: `${count} bildirim okundu işaretlendi.`,
      });
    } catch (error) {
      onFlash({
        tone: "err",
        text: errorMessage(error, "Bildirimler güncellenemedi, tekrar deneyin."),
      });
    } finally {
      setBusy(null);
    }
  }

  return (
    <section aria-label="Bildirimler" className="member-list">
      {unread > 0 && (
        <div className="member-actions member-actions-tight">
          <button
            type="button"
            className="member-btn approve"
            disabled={busy !== null}
            onClick={() => void markEverything()}
          >
            {busy === "all" ? "İşaretleniyor…" : "Tümünü okundu işaretle"}
          </button>
          <span className="member-inline">{unread} okunmamış bildirim</span>
        </div>
      )}
      {items.map((item) => {
        const slug = item.articleId
          ? slugById.get(item.articleId)
          : undefined;
        const kindLabel =
          item.kind === "breaking"
            ? "Son dakika"
            : item.kind === "digest"
              ? "Özet"
              : item.kind === "fair"
                ? "Fuar"
                : item.kind === "article"
                  ? "Haber"
                  : "Sistem";
        const hrefArticle = slug ? href(`/haberler/${slug}/`) : null;
        const openArticle = () => {
          if (!item.readAt) void markRead({ notificationId: item._id });
        };
        return (
          <article
            key={item._id}
            className={`member-notification${item.readAt ? "" : " unread"}`}
          >
            <div className="member-listing-top">
              <span
                className={`member-badge ${
                  item.kind === "breaking" ? "pending" : "approved"
                }`}
              >
                {kindLabel}
              </span>
              <span className="member-inline">{item.category}</span>
              <span className="member-inline">
                {formatDate(item.createdAt)}
              </span>
            </div>
            <h3>
              {hrefArticle ? (
                <a href={hrefArticle} onClick={openArticle}>
                  {item.title}
                </a>
              ) : (
                item.title
              )}
            </h3>
            <p className="member-note">{item.body}</p>
            <div className="member-actions member-actions-tight">
              {hrefArticle && (
                <a
                  className="member-btn"
                  href={hrefArticle}
                  onClick={openArticle}
                >
                  Haberi aç
                </a>
              )}
              {!item.readAt && (
                <button
                  type="button"
                  className="member-btn"
                  disabled={busy !== null}
                  onClick={() => void markOne(item._id)}
                >
                  {busy === item._id ? "İşaretleniyor…" : "Okundu işaretle"}
                </button>
              )}
            </div>
          </article>
        );
      })}
    </section>
  );
}
