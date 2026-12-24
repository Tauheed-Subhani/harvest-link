"use client";

import { ArrowDownWideNarrow, Check, TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { EstimateLabel } from "@/components/shared/EstimateLabel";
import { Money } from "@/components/shared/Money";
import { Quantity } from "@/components/shared/Quantity";
import { SampleTag } from "@/components/shared/SampleTag";
import { cn } from "@/lib/utils";
import { best, highest, LOT_KG, offers, type Offer } from "./sample";
import { useInView } from "./useInView";

type Order = "price" | "net";
const orders = [
  { key: "price", label: "byPrice" },
  { key: "net", label: "byNet" },
] as const;

const sorted: Record<Order, Offer[]> = {
  price: offers.toSorted((a, b) => b.pricePerMaund - a.pricePerMaund),
  net: offers,
};

const parts = [
  { key: "net", color: "bg-primary" },
  { key: "transport", color: "bg-active" },
  { key: "storage", color: "bg-accent-ochre" },
  { key: "other", color: "bg-input" },
] as const;

/** The sample offers in two orders. It changes once by itself, to show that it can. */
export function PriceBoard() {
  const t = useTranslations("landing");
  const [order, setOrder] = useState<Order>("price");
  const list = useRef<HTMLOListElement>(null);
  const tops = useRef(new Map<string, number>());
  const wasTouched = useRef(false);
  const isInView = useInView(list, "-30% 0px");

  function arrange(next: Order) {
    // Where each row stands now, so that it can slide from there.
    for (const row of list.current?.children ?? []) {
      const { buyer } = (row as HTMLElement).dataset;
      if (buyer) tops.current.set(buyer, (row as HTMLElement).offsetTop);
    }
    setOrder(next);
  }

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const row of list.current?.children ?? []) {
      const element = row as HTMLElement;
      const before = tops.current.get(element.dataset.buyer ?? "");
      if (before === undefined || before === element.offsetTop) continue;
      element.animate(
        [
          { transform: `translateY(${before - element.offsetTop}px)` },
          { transform: "none" },
        ],
        { duration: 650, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)" },
      );
    }
  }, [order]);

  useEffect(() => {
    if (!isInView || wasTouched.current) return;
    const timer = setTimeout(() => {
      if (wasTouched.current) return;
      wasTouched.current = true;
      arrange("net");
    }, 1400);
    return () => clearTimeout(timer);
  }, [isInView]);

  return (
    <div
      data-reveal=""
      className="overflow-hidden rounded-xl border bg-card shadow-overlay"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b p-4 md:px-8 md:py-5">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
          <span className="font-semibold">{t("example.lot")}</span>
          <Quantity quantityKg={LOT_KG} unit="maund" />
          <SampleTag />
        </p>
        <div
          role="group"
          aria-label={t("board.order")}
          className="flex flex-wrap items-center gap-1 rounded-lg bg-secondary p-1"
        >
          <ArrowDownWideNarrow
            aria-hidden
            className="mx-2 size-4.5 text-muted-foreground max-sm:hidden"
          />
          {orders.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              aria-pressed={order === key}
              onClick={() => {
                wasTouched.current = true;
                arrange(key);
              }}
              className="min-h-10 rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              {t(`board.${label}`)}
            </button>
          ))}
        </div>
      </div>
      <ol ref={list} className="relative">
        {sorted[order].map((offer, index) => {
          const isBest = offer === best;
          return (
            <li
              key={offer.buyer}
              data-buyer={offer.buyer}
              className="grid gap-x-8 gap-y-4 border-b bg-card p-4 last:border-0 md:px-8 md:py-6 lg:grid-cols-[2.5rem_minmax(0,1.1fr)_11.5rem_minmax(0,1.4fr)_12.5rem] lg:items-center"
            >
              <span
                className={cn(
                  "figures flex size-10 items-center justify-center rounded-full text-lg font-semibold transition-colors duration-500 max-lg:hidden",
                  index === 0 ? "bg-primary text-primary-foreground" : "bg-secondary",
                )}
              >
                {index + 1}
              </span>
              <div>
                <h3 className="text-lg font-semibold">{t(`example.${offer.buyer}`)}</h3>
                {isBest && (
                  <p className="flex items-center gap-1.5 text-sm text-good">
                    <Check aria-hidden className="size-4.5 shrink-0" />
                    {t("example.best")}
                  </p>
                )}
                {offer === highest && (
                  <p className="flex items-center gap-1.5 text-sm text-waiting">
                    <TriangleAlert aria-hidden className="size-4.5 shrink-0" />
                    {t("example.highest")}
                  </p>
                )}
              </div>
              <Figure label={t("example.offer")} isStrong={order === "price"}>
                <Money amount={offer.pricePerMaund} per="maund" />
              </Figure>
              <div className="flex min-w-0 flex-col gap-3">
                <div
                  aria-hidden
                  className="grow-inline flex h-3 gap-0.5 overflow-hidden rounded-full"
                >
                  {parts.map(
                    ({ key, color }) =>
                      offer[key] > 0 && (
                        <span
                          key={key}
                          className={color}
                          style={{ flexGrow: offer[key] }}
                        />
                      ),
                  )}
                </div>
                <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
                  {parts.slice(1).map(({ key, color }) => (
                    <div key={key} className="flex items-center gap-1.5">
                      <dt className="flex items-center gap-1.5 text-muted-foreground">
                        <span aria-hidden className={cn("size-2 rounded-full", color)} />
                        {t(`example.${key as "transport" | "storage" | "other"}`)}
                      </dt>
                      <dd className="font-medium">
                        <Money amount={offer[key]} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
              <Figure label={t("example.net")} isStrong={order === "net"}>
                <EstimateLabel kind="estimate">
                  <Money amount={offer.net} />
                </EstimateLabel>
              </Figure>
            </li>
          );
        })}
      </ol>
      <p className="border-t bg-muted p-4 text-sm text-muted-foreground md:px-8">
        {t("example.note")}
      </p>
    </div>
  );
}

/** The figure that decides the order stands out. */
function Figure({
  label,
  isStrong,
  children,
}: {
  label: string;
  isStrong: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p
        className={cn(
          "font-semibold transition-colors duration-500",
          isStrong ? "text-lg text-primary" : "text-foreground",
        )}
      >
        {children}
      </p>
    </div>
  );
}
