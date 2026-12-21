import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import {
  api,
  errorMessage,
  href,
  loginHref,
  type ManagedListing,
} from "../../lib/member";
import { MemberProvider, useMember } from "./MemberProvider";

/**
 * İlan sayfasındaki “Favorilere ekle” düğmesi ve favori sayısı.
 *
 * Favoriler üyenin Convex hesabına yazılır; aynı hesap Android
 * uygulamasındaki Favoriler ekranında da görünür.
 */
export default function ListingFavoriteButton({
  convexUrl,
  slug,
}: {
  convexUrl: string;
  slug: string;
}) {
  return (
    <MemberProvider convexUrl={convexUrl}>
      <FavoriteControl slug={slug} />
    </MemberProvider>
  );
}

function FavoriteControl({ slug }: { slug: string }) {
  const { isLoading, isAuthenticated } = useMember();
  const listing = useQuery(api.listings.getBySlug, { slug }) as
    | ManagedListing
    | null
    | undefined;
  const favorites = useQuery(
    api.listings.myFavorites,
    isAuthenticated ? {} : "skip",
  ) as ManagedListing[] | undefined;
  const toggleFavorite = useMutation(api.listings.toggleFavorite);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{
    tone: "ok" | "err";
    text: string;
  } | null>(null);

  if (isLoading) {
    return (
      <div className="story-actions">
        <span className="story-note">Oturum kontrol ediliyor…</span>
      </div>
    );
  }

  const count = listing?.favoriteCount ?? 0;
  const saved = Boolean(
    listing && favorites?.some((item) => item._id === listing._id),
  );

  if (!isAuthenticated) {
    return (
      <div className="story-actions">
        <a className="story-action" href={loginHref()}>
          ♡ Favorilere ekle{count > 0 ? ` · ${count}` : ""}
        </a>
        <span className="story-note">
          Favori ilanlar için <a href={loginHref()}>giriş yapın</a>.
        </span>
      </div>
    );
  }

  async function handleFavorite() {
    if (!listing) return;
    setNote(null);
    setBusy(true);
    try {
      const result = (await toggleFavorite({
        listingId: listing._id,
      })) as { saved: boolean };
      setNote({
        tone: "ok",
        text: result.saved
          ? "İlan favorilere eklendi. Hesabım sayfasında görebilirsiniz."
          : "İlan favorilerden çıkarıldı.",
      });
    } catch (error) {
      setNote({
        tone: "err",
        text: errorMessage(error, "Favori işlemi tamamlanamadı, tekrar deneyin."),
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="story-actions">
      <button
        type="button"
        className={`story-action${saved ? " active" : ""}`}
        aria-pressed={saved}
        disabled={busy || listing === undefined || favorites === undefined}
        onClick={() => void handleFavorite()}
      >
        {busy
          ? "Kaydediliyor…"
          : saved
            ? `♥ Favoride${count > 0 ? ` · ${count}` : ""}`
            : `♡ Favorilere ekle${count > 0 ? ` · ${count}` : ""}`}
      </button>
      {note && (
        <span
          className={`story-note${note.tone === "err" ? " story-note-err" : ""}`}
        >
          {note.text}
        </span>
      )}
      {note?.tone === "ok" && (
        <a className="story-note story-link" href={href("/hesabim/?sekme=favoriler")}>
          Favorilerime git →
        </a>
      )}
    </div>
  );
}
