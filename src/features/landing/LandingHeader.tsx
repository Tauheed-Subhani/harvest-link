import { useTranslations } from "next-intl";
import { BrandMark } from "@/components/shell/Brand";
import { LanguageSwitcher } from "@/components/shell/LanguageSwitcher";
import { Link } from "@/i18n/navigation";
import { width } from "./layout";
import { pageLinks } from "./pageLinks";

export function LandingHeader() {
  const t = useTranslations();
  return (
    <header className="sticky top-0 z-40 border-b border-sidebar-foreground/10 bg-dusk/92 text-sidebar-foreground backdrop-blur-lg">
      <div className={`${width} flex min-h-16 items-center justify-between gap-3`}>
        <Link
          href="/"
          className="flex min-h-11 items-center gap-2.5 text-lg font-semibold"
        >
          <BrandMark />
          <bdi lang="en" className="max-sm:sr-only">
            {t("common.appName")}
          </bdi>
        </Link>
        <nav aria-label={t("landing.nav.label")} className="max-lg:hidden">
          <ul className="flex items-center gap-7 text-sm">
            {pageLinks.map(({ key, href }) => (
              <li key={key}>
                <a
                  href={href}
                  className="inline-flex min-h-11 items-center text-sidebar-foreground/85 transition-colors duration-150 hover:text-wheat"
                >
                  {t(`landing.nav.${key}`)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-4">
          <LanguageSwitcher isOnDark />
          <Link
            href="/sign-in"
            className="inline-flex min-h-11 items-center text-sm font-semibold hover:text-wheat max-md:hidden"
          >
            {t("landing.signIn")}
          </Link>
        </div>
      </div>
    </header>
  );
}
