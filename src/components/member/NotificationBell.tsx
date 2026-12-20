import { useQuery } from "convex/react";
import { api, href, type NotificationItem } from "../../lib/member";
import { MemberProvider, useMember } from "./MemberProvider";

/**
 * Başlıktaki bildirim zili.
 *
 * Giriş yapmış üyenin okunmamış bildirim sayısını gösterir; tıklanınca
 * `/hesabim/` sayfasının Bildirimler sekmesi açılır. Giriş yoksa görünmez.
 */
export default function NotificationBell({ convexUrl }: { convexUrl: string }) {
  return (
    <MemberProvider convexUrl={convexUrl}>
      <Bell />
    </MemberProvider>
  );
}

function Bell() {
  const { isLoading, isAuthenticated } = useMember();
  const notifications = useQuery(
    api.news.myNotifications,
    isAuthenticated ? { limit: 50 } : "skip",
  ) as NotificationItem[] | undefined;

  if (isLoading || !isAuthenticated) return null;

  const unread = notifications?.filter((item) => !item.readAt).length ?? 0;
  const label =
    unread > 0
      ? `Bildirimler: ${unread} okunmamış`
      : "Bildirimler";

  return (
    <a
      className={`nav-bell${unread > 0 ? " has-unread" : ""}`}
      href={href("/hesabim/?sekme=bildirimler")}
      aria-label={label}
      title={label}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
      {unread > 0 && (
        <span className="nav-bell-count">{unread > 99 ? "99+" : unread}</span>
      )}
    </a>
  );
}
