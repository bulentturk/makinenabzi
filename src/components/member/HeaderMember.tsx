import { useQuery } from "convex/react";
import {
  api,
  href,
  type NotificationItem,
} from "../../lib/member";
import { MemberProvider, useMember } from "./MemberProvider";

/**
 * Başlıktaki üye alanı: bildirim zili ve hesap düğmesi tek adada.
 *
 * İkisi aynı oturumu ve aynı Convex bağlantısını paylaşır. Giriş yoksa zil
 * görünmez, düğme "Hesap / Üye ol" olarak giriş sayfasına gider. Üye girince
 * zil okunmamış sayısını gösterir, düğme "Hesabım" olur ve `/hesabim/`
 * sayfasını açar. Misafir (anonim) oturumlar üye sayılmaz.
 */
export default function HeaderMember({ convexUrl }: { convexUrl: string }) {
  return (
    <MemberProvider convexUrl={convexUrl}>
      <HeaderMemberInner />
    </MemberProvider>
  );
}

function HeaderMemberInner() {
  return (
    <>
      <Bell />
      <AccountLink />
    </>
  );
}

function Bell() {
  const { isLoading, isAuthenticated, user } = useMember();
  const isMember =
    !isLoading && isAuthenticated && Boolean(user) && !user?.isAnonymous;
  const notifications = useQuery(
    api.news.myNotifications,
    isMember ? { limit: 50 } : "skip",
  ) as NotificationItem[] | undefined;

  if (!isMember) return null;

  const unread = notifications?.filter((item) => !item.readAt).length ?? 0;
  const label =
    unread > 0 ? `Bildirimler: ${unread} okunmamış` : "Bildirimler";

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

function AccountLink() {
  const { isLoading, isAuthenticated, user } = useMember();
  const isMember =
    !isLoading && isAuthenticated && Boolean(user) && !user?.isAnonymous;
  return (
    <a
      className={`nav-account${isMember ? " is-member" : ""}`}
      href={href(isMember ? "/hesabim/" : "/hesap/")}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M20 21a8 8 0 0 0-16 0" />
        <circle cx="12" cy="8" r="4" />
      </svg>
      <span>{isMember ? "Hesabım" : "Hesap / Üye ol"}</span>
    </a>
  );
}
