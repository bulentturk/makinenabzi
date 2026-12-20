import { ConvexProvider, ConvexReactClient, useMutation, useQuery } from "convex/react";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { api, errorMessage } from "../lib/member";

/**
 * Üye olmadan e-posta haber aboneliği formu.
 *
 * E-posta adresi ve isteğe bağlı alan seçimi Convex `subscribers` tablosuna
 * yazılır. Seçim boşsa tüm alanların haftalık özeti gönderilir. Bağlantıda
 * `?iptal=<kod>` varsa abonelik kaldırılır ve sonuç gösterilir.
 */

type CategoryStats = {
  total: number;
  categories: { label: string; count: number }[];
};

export default function NewsletterForm({
  convexUrl,
  compact = false,
}: {
  convexUrl: string;
  compact?: boolean;
}) {
  const client = useMemo(() => new ConvexReactClient(convexUrl), [convexUrl]);
  return (
    <ConvexProvider client={client}>
      <Form compact={compact} />
    </ConvexProvider>
  );
}

function readToken(): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get("iptal");
}

function Form({ compact }: { compact: boolean }) {
  const stats = useQuery(api.news.categoryStats) as CategoryStats | undefined;
  const subscribe = useMutation(api.newsletter.subscribe);
  const unsubscribe = useMutation(api.newsletter.unsubscribe);
  const [email, setEmail] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ tone: "ok" | "err"; text: string } | null>(
    null,
  );
  const [cancelled, setCancelled] = useState<string | null>(null);
  const cancelHandled = useRef(false);

  useEffect(() => {
    const token = readToken();
    if (!token || cancelHandled.current) return;
    cancelHandled.current = true;
    void (async () => {
      try {
        const result = (await unsubscribe({ token })) as { ok: boolean };
        setCancelled(
          result.ok
            ? "E-posta aboneliğiniz kaldırıldı. Artık özet e-postası gönderilmeyecek."
            : "Abonelik bağlantısı geçersiz veya abonelik zaten kaldırılmış.",
        );
      } catch (error) {
        setCancelled(
          errorMessage(error, "Abonelik kaldırılamadı, tekrar deneyin."),
        );
      } finally {
        try {
          window.history.replaceState({}, "", window.location.pathname);
        } catch {
          // Adres temizlenemezse sayfa yine çalışır.
        }
      }
    })();
  }, [unsubscribe]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNote(null);
    setBusy(true);
    try {
      const result = (await subscribe({ email, categories: selected })) as {
        ok: boolean;
        already: boolean;
      };
      setNote({
        tone: "ok",
        text: result.already
          ? "Bu e-posta adresi zaten abone. Alan seçiminiz güncellendi."
          : "Abonelik kaydedildi. Haftalık özet her pazartesi e-postanıza gelir.",
      });
      setEmail("");
    } catch (error) {
      setNote({
        tone: "err",
        text: errorMessage(error, "Abonelik kaydedilemedi, tekrar deneyin."),
      });
    } finally {
      setBusy(false);
    }
  }

  function toggleCategory(label: string) {
    setSelected((current) =>
      current.includes(label)
        ? current.filter((item) => item !== label)
        : [...current, label],
    );
  }

  if (cancelled) {
    return (
      <div className="newsletter-card">
        <span className="eyebrow">E-posta aboneliği</span>
        <h2>Haber aboneliği</h2>
        <p className="member-alert ok" role="status">
          {cancelled}
        </p>
        {!compact && (
          <p className="member-fine">
            Yeniden abone olmak için{" "}
            <a href="/haber-aboneligi/">haber aboneliği sayfasını</a> kullanın.
          </p>
        )}
      </div>
    );
  }

  const categories = stats?.categories ?? [];

  return (
    <div className="newsletter-card" id="haber-abonelik">
      <span className="eyebrow">E-posta aboneliği</span>
      <h2>Haberleri e-postayla alın</h2>
      <p className="member-note">
        Üye olmanız gerekmez. Seçtiğiniz alanların haftalık özeti her pazartesi
        e-postanıza gelir. Dilediğiniz an bağlantıyla bırakabilirsiniz.
      </p>
      <form className="newsletter-form" onSubmit={handleSubmit}>
        <label className="member-field">
          <span>E-posta</span>
          <input
            type="email"
            required
            autoComplete="email"
            placeholder="ad@sirket.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={busy}
          />
        </label>
        {categories.length > 0 && (
          <div className="newsletter-cats">
            <span className="newsletter-cats-label">
              İlgi alanları (isteğe bağlı — boşsa tüm alanlar)
            </span>
            <div className="watch-options">
              {categories.map((item) => {
                const checked = selected.includes(item.label);
                return (
                  <label
                    key={item.label}
                    className={`watch-option${checked ? " active" : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={busy}
                      onChange={() => toggleCategory(item.label)}
                    />
                    <span>
                      {item.label}
                      <small>{item.count} haber</small>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        )}
        <div className="newsletter-actions">
          <button
            type="submit"
            className="button primary"
            disabled={busy}
          >
            {busy ? "Kaydediliyor…" : "Abone ol"}
          </button>
          <span className="member-fine">
            E-postanız yalnız haber özeti için kullanılır.
          </span>
        </div>
        {note && (
          <p
            className={`member-alert ${note.tone}`}
            role={note.tone === "err" ? "alert" : "status"}
          >
            {note.text}
          </p>
        )}
      </form>
    </div>
  );
}
