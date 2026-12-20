import { href } from "../../lib/member";
import { MemberProvider, useMember } from "./MemberProvider";

/**
 * Başlıktaki hesap düğmesi.
 *
 * Giriş yapılmamışsa "Hesap / Üye ol" olarak giriş sayfasına gider. Üye
 * girince "Hesabım" olur ve `/hesabim/` sayfasını açar. Misafir (anonim)
 * oturumlar üye sayılmaz.
 */
export default function NavAccount({ convexUrl }: { convexUrl: string }) {
  return (
    <MemberProvider convexUrl={convexUrl}>
      <AccountLink />
    </MemberProvider>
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
