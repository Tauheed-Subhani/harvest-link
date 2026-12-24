"use client";

import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { localeNames, routing, type AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

type SwitcherProps = {
  /** Also saves the choice to the profile of someone who is signed in. */
  onChoose?: (locale: AppLocale) => unknown;
  isOnDark?: boolean;
  /** The id of a visible heading, where the page has a second switcher. */
  labelledBy?: string;
};

function LanguageLinks(props: SwitcherProps & { query: string }) {
  const { query, onChoose, isOnDark = false, labelledBy } = props;
  const t = useTranslations("common");
  const pathname = usePathname();
  const current = useLocale();

  return (
    <nav aria-label={labelledBy ? undefined : t("language")} aria-labelledby={labelledBy}>
      <ul
        className={cn(
          "flex items-center gap-0.5 rounded-lg p-0.5",
          isOnDark ? "bg-sidebar-foreground/10" : "bg-secondary",
        )}
      >
        {routing.locales.map((locale) => (
          <li key={locale}>
            <Link
              href={query ? `${pathname}?${query}` : pathname}
              locale={locale}
              lang={locale}
              hrefLang={locale}
              scroll={false}
              onClick={() => onChoose?.(locale)}
              aria-current={locale === current ? "true" : undefined}
              className={cn(
                "flex min-h-10 min-w-11 items-center justify-center rounded-md px-2 text-sm whitespace-nowrap transition-colors duration-150 aria-[current]:bg-card aria-[current]:font-semibold aria-[current]:text-primary aria-[current]:shadow-panel md:min-h-8 md:px-3",
                isOnDark
                  ? "text-sidebar-foreground/85 hover:text-sidebar-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {localeNames[locale]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function LanguageLinksWithQuery(props: SwitcherProps) {
  return <LanguageLinks query={useSearchParams().toString()} {...props} />;
}

/** Keeps the page and its filters. next-intl remembers the choice in a cookie. */
export function LanguageSwitcher(props: SwitcherProps) {
  return (
    <Suspense fallback={<LanguageLinks query="" {...props} />}>
      <LanguageLinksWithQuery {...props} />
    </Suspense>
  );
}
