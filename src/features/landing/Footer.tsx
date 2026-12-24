import { useTranslations } from "next-intl";
import { Brand } from "@/components/shell/Brand";
import { LanguageSwitcher } from "@/components/shell/LanguageSwitcher";
import { Link } from "@/i18n/navigation";
import { width } from "./layout";
import { pageLinks } from "./pageLinks";

const link =
  "inline-flex min-h-11 items-center underline-offset-4 hover:text-wheat hover:underline md:min-h-9";

export function Footer() {
  const t = useTranslations("landing");
  return (
    <footer className="bg-dusk text-sidebar-foreground">
      <div
        className={`${width} grid gap-10 border-t border-sidebar-foreground/15 py-14 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto]`}
      >
        <div className="flex max-w-sm flex-col gap-4">
          <Brand />
          <p className="text-sidebar-muted">{t("title")}</p>
        </div>
        <nav aria-labelledby="footer-page">
          <h2 id="footer-page" className="mb-2 text-sm font-semibold text-sidebar-muted">
            {t("footerNav.page")}
          </h2>
          <ul>
            {pageLinks.map(({ href, key }) => (
              <li key={key}>
                <a href={href} className={link}>
                  {t(`nav.${key}`)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-labelledby="footer-account">
          <h2
            id="footer-account"
            className="mb-2 text-sm font-semibold text-sidebar-muted"
          >
            {t("footerNav.account")}
          </h2>
          <ul>
            <li>
              <Link href="/sign-up" className={link}>
                {t("createAccount")}
              </Link>
            </li>
            <li>
              <Link href="/sign-in" className={link}>
                {t("signIn")}
              </Link>
            </li>
          </ul>
        </nav>
        <div className="flex flex-col items-start gap-3">
          <h2 id="footer-language" className="text-sm font-semibold text-sidebar-muted">
            {t("footerNav.language")}
          </h2>
          <LanguageSwitcher isOnDark labelledBy="footer-language" />
        </div>
      </div>
      <div className={`${width} pb-8`}>
        <p className="border-t border-sidebar-foreground/15 pt-6 text-sm text-sidebar-muted">
          {t("footer")}
        </p>
      </div>
    </footer>
  );
}
