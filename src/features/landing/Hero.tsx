import { ArrowDown, ArrowRight, Check, TrendingUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { Money } from "@/components/shared/Money";
import { SampleTag } from "@/components/shared/SampleTag";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { FieldBackdrop } from "./FieldBackdrop";
import { HeroField } from "./HeroField";
import { width } from "./layout";
import { best, highest } from "./sample";

export function Hero() {
  const t = useTranslations("landing");
  return (
    <section className="relative isolate -mt-16 overflow-hidden bg-dusk text-sidebar-foreground">
      {/* On phones the text is longer than the screen, and the field stays on the first one. */}
      <div className="absolute inset-x-0 top-0 -z-10 h-svh lg:h-full">
        <FieldBackdrop />
        <HeroField />
        {/* Keeps the text readable over the field. */}
        <div className="absolute inset-0 bg-linear-to-b from-dusk/60 via-dusk/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-dusk to-transparent" />
      </div>
      <div
        className={`${width} grid min-h-svh content-start gap-10 pt-28 pb-44 md:pt-36 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-12 lg:pb-32 xl:pt-44`}
      >
        <div className="flex flex-col items-start gap-6">
          <h1 className="max-w-[13ch] text-hero font-semibold lg:text-display rtl:max-w-none">
            {t("title")}
          </h1>
          <p className="max-w-[54ch] text-sidebar-foreground/90 md:text-lg">
            {t("intro")}
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              asChild
              className="min-h-12 bg-wheat px-6 text-base font-semibold text-dusk hover:bg-wheat-tint md:min-h-12"
            >
              <Link href="/sign-up">
                {t("createAccount")}
                <ArrowRight aria-hidden className="rtl:rotate-180" />
              </Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              className="min-h-12 border-sidebar-foreground/30 bg-dusk/40 px-6 text-base text-sidebar-foreground backdrop-blur-sm hover:bg-dusk/70 md:min-h-12"
            >
              <a href="#how-it-works">
                {t("seeHow")}
                <ArrowDown aria-hidden />
              </a>
            </Button>
          </div>
          <Link
            href="/sign-in"
            className="-mt-3 inline-flex min-h-11 items-center rounded-lg bg-dusk/80 px-4 font-semibold underline underline-offset-4 md:hidden"
          >
            {t("signIn")}
          </Link>
        </div>
        <OfferCard />
      </div>
    </section>
  );
}

/** The whole idea in two lines: the lower price leaves more. */
function OfferCard() {
  const t = useTranslations("landing");
  const rows = [
    { offer: highest, label: t("hero.highest"), isBest: false },
    { offer: best, label: t("hero.best"), isBest: true },
  ];
  return (
    <section
      aria-labelledby="hero-card"
      className="w-full max-w-md self-start rounded-xl border border-sidebar-foreground/20 bg-dusk/65 p-5 shadow-overlay backdrop-blur-xl lg:mt-3 lg:justify-self-end"
    >
      <h2
        id="hero-card"
        className="flex items-center justify-between gap-3 font-semibold"
      >
        {t("hero.card")}
        <span className="font-normal text-foreground">
          <SampleTag />
        </span>
      </h2>
      <ul className="mt-4 flex flex-col gap-2">
        {rows.map(({ offer, label, isBest }) => (
          <li
            key={offer.buyer}
            className={
              isBest
                ? "rounded-lg bg-wheat p-4 text-dusk"
                : "rounded-lg border border-sidebar-foreground/15 p-4"
            }
          >
            <p className="flex items-center gap-2 text-sm font-medium">
              {isBest ? (
                <Check aria-hidden className="size-4.5 shrink-0" strokeWidth={2.25} />
              ) : (
                <TrendingUp aria-hidden className="size-4.5 shrink-0" />
              )}
              {label}
            </p>
            <div className="mt-1 flex flex-wrap items-end justify-between gap-x-4">
              <p className="text-sm">
                {t(`scene.${offer.buyer}`)}
                <br />
                <Money amount={offer.pricePerMaund} per="maund" />
              </p>
              <p className="text-end text-sm">
                {t("hero.keeps")}
                <br />
                <span className="text-lg font-semibold">
                  <Money amount={offer.net} />
                </span>
              </p>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm font-medium text-wheat">
        {t.rich("hero.more", { money: () => <Money amount={best.net - highest.net} /> })}
      </p>
    </section>
  );
}
