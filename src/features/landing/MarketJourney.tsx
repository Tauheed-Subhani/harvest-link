"use client";

import { Box as Cube } from "lucide-react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { figure } from "@/components/shared/figure";
import { Money } from "@/components/shared/Money";
import { SampleTag } from "@/components/shared/SampleTag";
import { Button } from "@/components/ui/button";
import { useMediaQuery, useWebGl } from "@/features/network/components/useBrowserCheck";
import { cn } from "@/lib/utils";
import { offers, type BuyerKey } from "./sample";
import { useInView } from "./useInView";
import { useSceneAllowed } from "./useSceneAllowed";

const MarketScene = dynamic(
  () => import("./MarketScene").then((module) => module.MarketScene),
  { ssr: false },
);

export function MarketJourney() {
  const t = useTranslations("landing");
  const box = useRef<HTMLDivElement>(null);
  const isNear = useInView(box, "300px");
  const isInView = useInView(box);
  const isAllowed = useSceneAllowed();
  const canDraw = useWebGl();
  const isStill = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [buyer, setBuyer] = useState<BuyerKey>("faisalabad");
  const [isAsked, setIsAsked] = useState(false);
  const [wasNear, setWasNear] = useState(false);
  if (isNear && !wasNear) setWasNear(true);

  const offer = offers.find((item) => item.buyer === buyer)!;
  const isShown = (isAllowed && wasNear) || isAsked;
  const names = {
    faisalabad: t("scene.faisalabad"),
    lahore: t("scene.lahore"),
    multan: t("scene.multan"),
    farm: t("scene.farm"),
    store: t("scene.store"),
  };
  const facts = [
    {
      label: t("scene.distance"),
      value: t.rich("scene.km", { km: offer.km, n: figure }),
    },
    { label: t("example.transport"), value: <Money amount={offer.transport} /> },
    { label: t("example.storage"), value: <Money amount={offer.storage} /> },
    {
      label: t("example.offer"),
      value: <Money amount={offer.pricePerMaund} per="maund" />,
    },
  ];

  return (
    <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,23rem)_minmax(0,1fr)] lg:gap-4">
      <div className="z-10 flex flex-col gap-5" data-reveal="">
        <div role="group" aria-label={t("scene.choose")} className="flex flex-col gap-2">
          {offers.map(({ buyer: key }) => (
            <button
              key={key}
              type="button"
              aria-pressed={key === buyer}
              onClick={() => setBuyer(key)}
              className="flex min-h-12 items-center justify-between gap-3 rounded-lg border border-sidebar-foreground/15 px-4 py-1 text-start font-medium transition-colors duration-200 hover:border-wheat/60 aria-pressed:border-wheat aria-pressed:bg-wheat aria-pressed:text-dusk"
            >
              {names[key]}
              <span
                aria-hidden
                className={cn(
                  "size-2.5 rounded-full border border-current",
                  key === buyer && "bg-current",
                )}
              />
            </button>
          ))}
        </div>
        <div
          aria-live="polite"
          className="flex flex-col gap-4 rounded-lg border border-sidebar-foreground/15 bg-dusk/70 p-5 backdrop-blur-md"
        >
          <div>
            <p className="flex items-center justify-between gap-2 text-sm text-sidebar-muted">
              {t("costs.keeps")}
              <span className="text-foreground">
                <SampleTag />
              </span>
            </p>
            <p className="text-2xl font-semibold text-wheat">
              <EstimateText>
                <Money amount={offer.net} />
              </EstimateText>
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            {facts.map(({ label, value }) => (
              <div key={label}>
                <dt className="text-sidebar-muted">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="border-t border-sidebar-foreground/15 pt-3 text-sm">
            {t(offer.storage > 0 ? "scene.viaStore" : "scene.direct")}
          </p>
        </div>
      </div>
      <div ref={box} className="flex flex-col gap-2">
        <div
          className={cn(
            "relative -mx-4 md:mx-0",
            isShown ? "h-[24rem] md:h-[38rem]" : "min-h-32 lg:h-[38rem]",
          )}
        >
          {isShown ? (
            <MarketScene
              buyer={buyer}
              names={names}
              isActive={isInView}
              isStill={isStill}
            />
          ) : (
            canDraw && (
              <div className="flex h-full min-h-32 flex-col items-center justify-center gap-2 px-4">
                <Button
                  onClick={() => setIsAsked(true)}
                  className="bg-wheat px-6 text-dusk hover:bg-wheat-tint"
                >
                  <Cube aria-hidden />
                  {t("scene.show")}
                </Button>
                <p className="text-sm text-sidebar-muted">
                  {t.rich("scene.size", { n: figure })}
                </p>
              </div>
            )
          )}
        </div>
        {isShown && (
          <p className="text-center text-sm text-sidebar-muted">{t("scene.drag")}</p>
        )}
      </div>
    </div>
  );
}

/** The estimate label for a dark surface. */
function EstimateText({ children }: { children: React.ReactNode }) {
  const t = useTranslations("common");
  return (
    <span className="inline-flex flex-wrap items-center gap-x-2">
      <span className="border-b border-dotted border-wheat/60">{children}</span>
      <span className="text-sm font-normal text-sidebar-muted">{t("estimate")}</span>
    </span>
  );
}
