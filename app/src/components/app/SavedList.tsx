import { api } from "@/convex/_generated/api";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import { useOfflineQuery } from "@/hooks/use-offline-query";
import { cn } from "@/lib/utils";
import { useMutation } from "convex/react";
import {
  BookmarkX,
  Check,
  Folder,
  Pencil,
  StickyNote,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { NewsCard } from "./NewsCard";

type SavedArticle = Doc<"articles"> & {
  folder?: string | null;
  note?: string | null;
};

const ALL = "all";
const UNFILED = "__none__";

export function SavedList({
  savedIds,
  onOpenArticle,
  onToggleSave,
  onBrowseFeed,
}: {
  savedIds: Id<"articles">[];
  onOpenArticle: (articleId: Id<"articles">) => void;
  onToggleSave: (articleId: Id<"articles">) => void;
  onBrowseFeed: () => void;
}) {
  const bookmarks = useOfflineQuery<SavedArticle[]>(
    api.news.myBookmarks,
    {},
    "bookmarks",
  );
  const updateBookmark = useMutation(api.news.updateBookmark);

  const [filter, setFilter] = useState<string>(ALL);
  const [editing, setEditing] = useState<string | null>(null);
  const [folder, setFolder] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  const folders = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of bookmarks ?? []) {
      if (item.folder) {
        counts.set(item.folder, (counts.get(item.folder) ?? 0) + 1);
      }
    }
    return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0], "tr"));
  }, [bookmarks]);

  const unfiled = (bookmarks ?? []).filter((item) => !item.folder).length;
  const visible = (bookmarks ?? []).filter((item) =>
    filter === ALL
      ? true
      : filter === UNFILED
        ? !item.folder
        : item.folder === filter,
  );

  function startEdit(article: SavedArticle) {
    setEditing(article._id);
    setFolder(article.folder ?? "");
    setNote(article.note ?? "");
  }

  async function save(article: SavedArticle) {
    setBusy(article._id);
    try {
      await updateBookmark({
        articleId: article._id,
        folder,
        note,
      });
      toast.success("Kayıt güncellendi", {
        description: folder.trim() ? folder.trim() : "Klasörsüz",
      });
      setEditing(null);
    } catch (error) {
      toast.error("Kayıt güncellenemedi", {
        description: error instanceof Error ? error.message : undefined,
      });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="px-1">
        <h1 className="font-display text-xl font-semibold tracking-tight">
          Kaydedilenler
        </h1>
        <p className="mt-1 text-[0.82rem] text-muted-foreground">
          {bookmarks && bookmarks.length > 0
            ? `${bookmarks.length} haber kayıtlı${
                folders.length > 0 ? ` · ${folders.length} klasör` : ""
              }`
            : "Daha sonra okumak için haber kaydedin"}
        </p>
      </div>

      {bookmarks === undefined ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-24 animate-pulse rounded-2xl border border-border/70 bg-card"
            />
          ))}
        </div>
      ) : bookmarks.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-card/60 px-6 py-12 text-center">
          <span className="flex size-11 items-center justify-center rounded-full bg-secondary text-muted-foreground">
            <BookmarkX className="size-5" />
          </span>
          <div>
            <p className="font-display text-sm font-semibold">
              Kaydedilen haber yok
            </p>
            <p className="mt-1 text-[0.8rem] leading-relaxed text-muted-foreground">
              Akıştaki yer imi simgesine dokunarak haberleri buraya alın.
            </p>
          </div>
          <button
            type="button"
            onClick={onBrowseFeed}
            className="mt-1 inline-flex h-9 items-center rounded-lg bg-primary px-4 text-[0.8rem] font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Akışa dön
          </button>
        </div>
      ) : (
        <>
          <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1">
            <button
              type="button"
              onClick={() => setFilter(ALL)}
              aria-pressed={filter === ALL}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1 text-[0.72rem] font-semibold transition-colors",
                filter === ALL
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-muted-foreground hover:text-foreground",
              )}
            >
              Tümü · {bookmarks.length}
            </button>
            {folders.map(([name, count]) => (
              <button
                key={name}
                type="button"
                onClick={() => setFilter(name)}
                aria-pressed={filter === name}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1 text-[0.72rem] font-semibold transition-colors",
                  filter === name
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground hover:text-foreground",
                )}
              >
                <Folder className="size-3" />
                {name} · {count}
              </button>
            ))}
            {unfiled > 0 && (
              <button
                type="button"
                onClick={() => setFilter(UNFILED)}
                aria-pressed={filter === UNFILED}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-1 text-[0.72rem] font-semibold transition-colors",
                  filter === UNFILED
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground hover:text-foreground",
                )}
              >
                Klasörsüz · {unfiled}
              </button>
            )}
          </div>

          <datalist id="saved-folders">
            {folders.map(([name]) => (
              <option key={name} value={name} />
            ))}
          </datalist>

          {visible.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card/60 px-6 py-10 text-center text-[0.82rem] text-muted-foreground">
              Bu klasörde kayıtlı haber yok.
            </div>
          ) : (
            <div className="space-y-3">
              {visible.map((article) => (
                <div key={article._id} className="flex flex-col gap-1.5">
                  <NewsCard
                    article={article}
                    saved={savedIds.includes(article._id)}
                    onOpen={() => onOpenArticle(article._id)}
                    onToggleSave={() => onToggleSave(article._id)}
                  />
                  <div className="rounded-xl border border-border/60 bg-card px-3 py-2 shadow-soft">
                    <div className="flex flex-wrap items-center gap-2 text-[0.72rem] text-muted-foreground">
                      {article.folder ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[0.68rem] font-semibold text-foreground">
                          <Folder className="size-3" />
                          {article.folder}
                        </span>
                      ) : (
                        <span>Klasörsüz</span>
                      )}
                      {article.note && (
                        <span className="inline-flex items-start gap-1 text-foreground/80">
                          <StickyNote className="mt-0.5 size-3 shrink-0" />
                          {article.note}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          editing === article._id
                            ? setEditing(null)
                            : startEdit(article)
                        }
                        className="ml-auto inline-flex items-center gap-1 font-semibold text-primary"
                      >
                        <Pencil className="size-3" />
                        {editing === article._id ? "Kapat" : "Klasör / not"}
                      </button>
                    </div>

                    {editing === article._id && (
                      <div className="mt-2 grid gap-2 sm:grid-cols-[180px_1fr_auto] sm:items-end">
                        <label className="grid gap-1 text-[0.68rem] font-semibold text-muted-foreground">
                          Klasör
                          <input
                            list="saved-folders"
                            value={folder}
                            onChange={(event) => setFolder(event.target.value)}
                            maxLength={40}
                            placeholder="ör. Takip ettiklerim"
                            className="h-8 rounded-lg border border-border bg-background px-2 text-[0.78rem] font-normal text-foreground"
                          />
                        </label>
                        <label className="grid gap-1 text-[0.68rem] font-semibold text-muted-foreground">
                          Not
                          <input
                            value={note}
                            onChange={(event) => setNote(event.target.value)}
                            maxLength={500}
                            placeholder="Kısa not (isteğe bağlı)"
                            className="h-8 rounded-lg border border-border bg-background px-2 text-[0.78rem] font-normal text-foreground"
                          />
                        </label>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            disabled={busy === article._id}
                            onClick={() => void save(article)}
                            className="inline-flex h-8 items-center gap-1 rounded-lg bg-primary px-2.5 text-[0.72rem] font-semibold text-primary-foreground disabled:opacity-60"
                          >
                            <Check className="size-3" />
                            Kaydet
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditing(null)}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-border px-2.5 text-[0.72rem] font-semibold text-muted-foreground"
                          >
                            <X className="size-3" />
                            Vazgeç
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
