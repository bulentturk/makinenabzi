import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import {
  api,
  errorMessage,
  href,
  loginHref,
  type NewsArticle,
  type WatchPrefs,
} from "../../lib/member";
import { MemberProvider, useMember } from "./MemberProvider";

/**
 * Haber sayfasındaki “Kaydet” ve “Takip et” düğmeleri.
 *
 * Kaydetme ve takip listesi üyenin Convex hesabına yazılır; aynı hesap
 * Android uygulamasında da geçerlidir. Giriş yapılmamışsa düğmeler giriş
 * sayfasına yönlendirir ve girişten sonra bu sayfaya geri döner.
 */
export default function NewsSaveButton({
  convexUrl,
  slug,
  category,
}: {
  convexUrl: string;
  slug: string;
  category?: string;
}) {
  return (
    <MemberProvider convexUrl={convexUrl}>
      <SaveControls slug={slug} category={category} />
    </MemberProvider>
  );
}

function SaveControls({ slug, category }: { slug: string; category?: string }) {
  const { isLoading, isAuthenticated } = useMember();
  const article = useQuery(api.news.bySlug, { slug }) as
    | NewsArticle
    | null
    | undefined;
  const savedIds = useQuery(
    api.news.myBookmarkIds,
    isAuthenticated ? {} : "skip",
  ) as string[] | undefined;
  const prefs = useQuery(
    api.news.myPrefs,
    isAuthenticated ? {} : "skip",
  ) as WatchPrefs | undefined;
  const toggleBookmark = useMutation(api.news.toggleBookmark);
  const savePrefs = useMutation(api.news.savePrefs);
  const [busy, setBusy] = useState<null | "save" | "watch">(null);
  const [note, setNote] = useState<{ tone: "ok" | "err"; text: string } | null>(
    null,
  );

  if (isLoading) {
    return (
      <div className="story-actions">
        <span className="story-note">Oturum kontrol ediliyor…</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="story-actions">
        <a className="story-action" href={loginHref()}>
          ☆ Kaydet
        </a>
        {category && (
          <a className="story-action" href={loginHref()}>
            + {category} takip et
          </a>
        )}
        <span className="story-note">
          Haber kaydetmek ve sektör takibi için{" "}
          <a href={loginHref()}>giriş yapın</a>.
        </span>
      </div>
    );
  }

  const articleMissing = article === null;
  const saved = Boolean(article && savedIds?.includes(article._id));
  const following = Boolean(
    category && prefs && prefs.categories.includes(category),
  );
  const followingAll = Boolean(prefs && prefs.categories.length === 0);

  async function handleSave() {
    if (!article) return;
    setNote(null);
    setBusy("save");
    try {
      const result = (await toggleBookmark({ articleId: article._id })) as {
        saved: boolean;
      };
      setNote({
        tone: "ok",
        text: result.saved
          ? "Haber kaydedildi. Hesabım sayfasında görebilirsiniz."
          : "Haber kaydedilenlerden çıkarıldı.",
      });
    } catch (error) {
      setNote({
        tone: "err",
        text: errorMessage(error, "Haber kaydedilemedi, tekrar deneyin."),
      });
    } finally {
      setBusy(null);
    }
  }

  async function handleWatch() {
    if (!category || !prefs) return;
    setNote(null);
    setBusy("watch");
    const next = following
      ? prefs.categories.filter((item) => item !== category)
      : [...prefs.categories, category];
    try {
      await savePrefs({
        pushEnabled: prefs.pushEnabled,
        breakingOnly: prefs.breakingOnly,
        digest: prefs.digest,
        quietStart: prefs.quietStart,
        quietEnd: prefs.quietEnd,
        categories: next,
        emailWeekly: prefs.emailWeekly ?? false,
      });
      setNote({
        tone: "ok",
        text: next.includes(category)
          ? `${category} takip listenize eklendi.`
          : `${category} takip listenizden çıkarıldı.`,
      });
    } catch (error) {
      setNote({
        tone: "err",
        text: errorMessage(error, "Takip listesi güncellenemedi, tekrar deneyin."),
      });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="story-actions">
      {articleMissing ? (
        <span className="story-note">
          Bu haber henüz kayda hazır değil; birkaç dakika sonra tekrar deneyin.
        </span>
      ) : (
        <button
          type="button"
          className={`story-action${saved ? " active" : ""}`}
          aria-pressed={saved}
          disabled={
            busy !== null || article === undefined || savedIds === undefined
          }
          onClick={() => void handleSave()}
        >
          {busy === "save"
            ? "Kaydediliyor…"
            : saved
              ? "★ Kaydedildi"
              : "☆ Kaydet"}
        </button>
      )}
      {category && (
        <button
          type="button"
          className={`story-action${following ? " active" : ""}`}
          aria-pressed={following}
          disabled={busy !== null || !prefs}
          title={
            followingAll
              ? "Şu an tüm alanlar takipte. Bir alanı seçince takip listeniz yalnızca seçtiğiniz alanları içerir."
              : undefined
          }
          onClick={() => void handleWatch()}
        >
          {busy === "watch"
            ? "Güncelleniyor…"
            : following
              ? `✓ ${category} takipte`
              : `+ ${category} takip et`}
        </button>
      )}
      {note && (
        <span
          className={`story-note${note.tone === "err" ? " story-note-err" : ""}`}
        >
          {note.text}
        </span>
      )}
      {note && note.tone === "ok" && (
        <a className="story-note story-link" href={href("/hesabim/")}>
          Hesabıma git →
        </a>
      )}
    </div>
  );
}
