import {
  ArrowRight,
  BadgeCheck,
  Check,
  ClipboardList,
  EyeOff,
  Hand,
  ReceiptText,
  Sprout,
  Truck,
  UserRound,
  Warehouse,
  X,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { EstimateLabel } from "@/components/shared/EstimateLabel";
import { Money } from "@/components/shared/Money";
import { Quantity } from "@/components/shared/Quantity";
import { SampleTag } from "@/components/shared/SampleTag";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { CountUp } from "./CountUp";
import { FieldBackdrop } from "./FieldBackdrop";
import { width } from "./layout";
import { MarketJourney } from "./MarketJourney";
import { PriceBoard } from "./PriceBoard";
import { best, highest, LOT_KG } from "./sample";

const space = "py-16 md:py-28";

function Heading({
  id,
  title,
  children,
  className,
}: {
  id: string;
  title: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div data-reveal="" className={cn("flex max-w-2xl flex-col gap-4", className)}>
      <h2 id={id} className="text-hero font-semibold tracking-tight rtl:tracking-normal">
        {title}
      </h2>
      {children && <p className="text-lg opacity-85">{children}</p>}
    </div>
  );
}

export function Compare() {
  const t = useTranslations("landing");
  return (
    <section
      id="compare"
      aria-labelledby="compare-title"
      className="relative -mt-8 scroll-mt-8 rounded-t-[2rem] bg-background"
    >
      <div className={cn(width, space, "flex flex-col gap-10")}>
        <Heading id="compare-title" title={t("example.title")}>
          {t("board.text")}
        </Heading>
        <PriceBoard />
      </div>
    </section>
  );
}

const problems = ["price", "cost", "say"] as const;

export function Problem() {
  const t = useTranslations("landing.problem");
  return (
    <section aria-labelledby="problem-title" className="bg-wheat-tint">
      <div className={cn(width, space, "grid gap-12 lg:grid-cols-[2fr_3fr] lg:gap-20")}>
        <Heading
          id="problem-title"
          title={t("title")}
          className="lg:sticky lg:top-28 lg:self-start"
        >
          {t("text")}
        </Heading>
        <ol className="flex flex-col gap-12">
          {problems.map((key) => (
            <li key={key} data-reveal="" className="relative flex flex-col gap-5 ps-10">
              <span
                aria-hidden
                className="absolute inset-y-2 start-2 w-px bg-linear-to-b from-waiting/50 to-primary"
              />
              <div className="relative">
                <span className="absolute -start-10 top-1 flex size-4.5 items-center justify-center rounded-full bg-wheat-tint ring-2 ring-waiting" />
                <p className="text-sm font-medium text-waiting">{t("today")}</p>
                <p className="text-lg">{t(`${key}Now`)}</p>
              </div>
              <div className="relative">
                <span className="absolute -start-10 top-1 flex size-4.5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Check aria-hidden className="size-3" strokeWidth={3} />
                </span>
                <p className="text-sm font-medium text-primary">{t("answer")}</p>
                <p className="text-2xl font-semibold">{t(`${key}Then`)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const steps = ["register", "compare", "decide", "deliver"] as const;

/** Small pictures of the product. The text under each one says what they mean. */
function StepPicture({ step }: { step: (typeof steps)[number] }) {
  const t = useTranslations("landing");
  if (step === "register") {
    return (
      <div className="flex w-full items-center gap-3 rounded-lg border bg-card p-3 shadow-panel">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-wheat text-dusk">
          <Sprout className="size-5" />
        </span>
        <span className="min-w-0 text-sm">
          <span className="block font-medium">{t("example.lot")}</span>
          <Quantity quantityKg={LOT_KG} unit="maund" />
        </span>
      </div>
    );
  }
  if (step === "compare") {
    return (
      <div className="flex w-full flex-col gap-2.5">
        {["w-full bg-primary", "w-4/5 bg-secondary-action", "w-3/5 bg-input"].map(
          (bar) => (
            <span key={bar} className={cn("grow-inline block h-4 rounded-sm", bar)} />
          ),
        )}
      </div>
    );
  }
  if (step === "decide") {
    return (
      <div className="grid w-full grid-cols-2 gap-3">
        {[Check, X].map((Icon, index) => (
          <span
            key={index}
            className="flex h-16 items-center justify-center rounded-lg border-2 border-primary bg-card text-primary"
          >
            <Icon className="size-7" />
          </span>
        ))}
      </div>
    );
  }
  return (
    <div className="relative h-8 w-full">
      <span className="absolute inset-x-0 bottom-0 h-1 rounded-full bg-border" />
      <span className="animate-travel absolute bottom-1 text-primary">
        <Truck className="size-8 rtl:-scale-x-100" strokeWidth={1.5} />
      </span>
    </div>
  );
}

export function Steps() {
  const t = useTranslations("landing.how");
  return (
    <section aria-labelledby="how-it-works" className="bg-card">
      <div className={cn(width, space, "flex flex-col gap-14")}>
        <Heading id="how-it-works" title={t("title")} className="scroll-mt-24" />
        <ol
          data-reveal=""
          className="relative grid gap-12 md:grid-cols-2 lg:grid-cols-4 lg:gap-8"
        >
          <span
            aria-hidden
            className="grow-inline absolute inset-x-0 top-[8.45rem] h-0.5 bg-primary/25 max-lg:hidden"
          />
          {steps.map((step, index) => (
            <li key={step} className="relative flex flex-col gap-5">
              <div aria-hidden className="flex h-24 items-end">
                <StepPicture step={step} />
              </div>
              <span className="figures flex size-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground ring-8 ring-card">
                {index + 1}
              </span>
              <div className="flex flex-col gap-2">
                <h3 className="text-lg font-semibold">{t(`${step}Title`)}</h3>
                <p className="text-muted-foreground">{t(`${step}Text`)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Journey() {
  const t = useTranslations("landing.scene");
  return (
    <section
      aria-labelledby="journey-title"
      className="overflow-hidden bg-[radial-gradient(circle_at_68%_55%,color-mix(in_oklab,var(--sidebar),var(--secondary-action)_35%),var(--dusk)_62%)] text-sidebar-foreground"
    >
      <div className={cn(width, "flex flex-col gap-8 py-16 md:pt-24 md:pb-12")}>
        <Heading id="journey-title" title={t("title")}>
          {t("text")}
        </Heading>
        <MarketJourney />
      </div>
    </section>
  );
}

const costLines = [
  { key: "loss", label: "costs.loss", color: "bg-problem" },
  { key: "transport", label: "example.transport", color: "bg-active" },
  { key: "storage", label: "example.storage", color: "bg-accent-ochre" },
  { key: "other", label: "costs.commission", color: "bg-input" },
] as const;

export function Costs() {
  const t = useTranslations("landing");
  const largest = Math.max(...costLines.map(({ key }) => best[key]));
  return (
    <section
      id="costs"
      aria-labelledby="costs-title"
      className="scroll-mt-8 bg-background"
    >
      <div
        className={cn(width, space, "grid items-center gap-12 lg:grid-cols-2 lg:gap-20")}
      >
        <div className="flex flex-col gap-10">
          <Heading id="costs-title" title={t("costs.title")}>
            {t("costs.text")}
          </Heading>
          <div
            data-reveal=""
            className="flex flex-col gap-2 border-s-4 border-wheat ps-5"
          >
            <p className="text-2xl font-semibold text-balance">
              {t.rich("costs.lesson", {
                price: () => (
                  <Money amount={highest.pricePerMaund - best.pricePerMaund} />
                ),
                money: () => <Money amount={best.net - highest.net} />,
              })}
            </p>
            <p className="text-muted-foreground">{t("costs.why")}</p>
          </div>
        </div>
        <div
          data-reveal=""
          className="rounded-xl border bg-card p-6 shadow-overlay md:p-9 lg:rotate-1"
        >
          <div className="mb-6 flex items-center justify-between gap-3">
            <p className="font-semibold">{t("example.faisalabad")}</p>
            <SampleTag />
          </div>
          <dl className="flex flex-col">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-b-2 border-foreground pb-4">
              <dt>{t("costs.value")}</dt>
              <dd className="text-lg font-semibold">
                <Money amount={best.value} />
              </dd>
            </div>
            {costLines.map(({ key, label, color }) => (
              <div
                key={key}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-2 border-b border-dashed py-4"
              >
                <dt className="text-muted-foreground">{t(label)}</dt>
                <dd className="contents">
                  <span className="font-medium">
                    <span aria-hidden>{"− "}</span>
                    <Money amount={best[key]} />
                  </span>
                  <span aria-hidden className="col-span-2 h-1.5 rounded-full bg-muted">
                    <span
                      className={cn("grow-inline block h-full rounded-full", color)}
                      style={{ width: `${(best[key] / largest) * 100}%` }}
                    />
                  </span>
                </dd>
              </div>
            ))}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 rounded-lg bg-good-tint px-4 py-3">
              <dt className="font-semibold text-good">{t("costs.keeps")}</dt>
              <dd className="text-2xl font-semibold">
                <EstimateLabel kind="estimate">
                  <Money amount={best.net} />
                </EstimateLabel>
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}

const people = [
  { key: "agent", icon: UserRound, place: "lg:start-0 lg:top-0" },
  { key: "buyer", icon: ClipboardList, place: "lg:end-0 lg:top-0" },
  { key: "storage", icon: Warehouse, place: "lg:start-0 lg:bottom-0" },
  { key: "transport", icon: Truck, place: "lg:end-0 lg:bottom-0" },
] as const;

export function People() {
  const t = useTranslations("landing.people");
  return (
    <section aria-labelledby="people-title" className="border-y bg-card">
      <div className={cn(width, space, "flex flex-col gap-14")}>
        <Heading
          id="people-title"
          title={t("title")}
          className="mx-auto max-w-3xl text-center"
        />
        <div data-reveal="" className="relative lg:h-[30rem]">
          <svg
            aria-hidden
            viewBox="0 0 1216 480"
            preserveAspectRatio="none"
            fill="none"
            className="absolute inset-0 size-full max-lg:hidden"
          >
            {[
              "M380 84C520 84 520 240 608 240",
              "M836 84C696 84 696 240 608 240",
              "M380 396C520 396 520 240 608 240",
              "M836 396C696 396 696 240 608 240",
            ].map((path) => (
              <g key={path} strokeWidth="2">
                <path d={path} className="stroke-border" />
                <path d={path} className="animate-flow stroke-secondary-action" />
              </g>
            ))}
          </svg>
          <div className="z-10 mx-auto flex size-48 flex-col items-center justify-center rounded-full bg-primary text-center text-primary-foreground shadow-overlay ring-8 ring-good-tint lg:absolute lg:top-1/2 lg:left-1/2 lg:-translate-1/2">
            <Sprout aria-hidden className="size-9 text-wheat" strokeWidth={1.5} />
            <h3 className="text-lg font-semibold">{t("farmer")}</h3>
            <p className="px-4 text-sm">{t("farmerText")}</p>
          </div>
          <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:contents">
            {people.map(({ key, icon: Icon, place }) => (
              <li
                key={key}
                className={cn(
                  "flex items-start gap-4 rounded-xl border bg-background p-5 transition-[border-color,box-shadow] duration-200 hover:border-primary/60 hover:shadow-overlay lg:absolute lg:w-[24rem] lg:min-h-40",
                  place,
                )}
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-wheat-tint text-primary">
                  <Icon aria-hidden className="size-6" strokeWidth={1.6} />
                </span>
                <div>
                  <h3 className="text-lg font-semibold">{t(key)}</h3>
                  <p className="text-muted-foreground">{t(`${key}Text`)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

const promises = [
  { icon: Hand, title: "principles.farmerTitle", text: "principles.farmerText" },
  { icon: ReceiptText, title: "principles.costsTitle", text: "principles.costsText" },
  { icon: BadgeCheck, title: "trust.estimateTitle", text: "trust.estimateText" },
  { icon: EyeOff, title: "principles.privacyTitle", text: "principles.privacyText" },
] as const;

export function Trust() {
  const t = useTranslations("landing");
  return (
    <section
      id="trust"
      aria-labelledby="trust-title"
      className="scroll-mt-8 bg-secondary"
    >
      <div className={cn(width, space, "flex flex-col gap-12")}>
        <Heading id="trust-title" title={t("principles.title")} />
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <figure
            data-reveal=""
            className="flex flex-col justify-between gap-8 self-start rounded-xl bg-primary p-6 text-primary-foreground md:p-10"
          >
            <p className="text-2xl font-semibold">{t("trust.question")}</p>
            {/* A picture of the farmer's page, not controls. */}
            <div className="grid gap-3 sm:grid-cols-2">
              {(["accepts", "declines"] as const).map((answer) => (
                <p
                  key={answer}
                  className="flex min-h-24 items-center justify-center rounded-lg bg-card px-3 text-center text-lg font-semibold text-primary"
                >
                  {t(`trust.${answer}`)}
                </p>
              ))}
            </div>
            <figcaption>{t("trust.caption")}</figcaption>
          </figure>
          <ul className="flex flex-col divide-y divide-input/40">
            {promises.map(({ icon: Icon, title, text }) => (
              <li
                key={title}
                data-reveal=""
                className="flex items-start gap-5 py-6 first:pt-0 last:pb-0"
              >
                <Icon
                  aria-hidden
                  className="mt-1 size-6 shrink-0 text-primary"
                  strokeWidth={1.75}
                />
                <div>
                  <h3 className="text-lg font-semibold">{t(title)}</h3>
                  <p className="text-muted-foreground">{t(text)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Impact() {
  const t = useTranslations("landing.impact");
  const results = [
    { key: "net", value: Math.round(best.net) - Math.round(highest.net), isMoney: true },
    { key: "road", value: highest.transport - best.transport, isMoney: true },
    { key: "consent", value: 0, isMoney: false },
    { key: "languages", value: 3, isMoney: false },
  ] as const;
  return (
    <section aria-labelledby="impact-title" className="bg-background">
      <div className={cn(width, space, "flex flex-col gap-12")}>
        <Heading id="impact-title" title={t("title")} />
        <ul
          data-reveal=""
          className="grid border-t-2 border-foreground sm:grid-cols-2 lg:grid-cols-[1.35fr_1.35fr_1fr_1fr]"
        >
          {results.map(({ key, value, isMoney }) => (
            <li key={key} className="flex flex-col gap-2 border-b py-7 pe-8">
              <p className="text-hero font-semibold whitespace-nowrap text-primary">
                <CountUp value={value} isMoney={isMoney} />
              </p>
              <p className="max-w-[30ch] text-muted-foreground">{t(key)}</p>
            </li>
          ))}
        </ul>
        <p className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <SampleTag />
          {t("note")}
        </p>
      </div>
    </section>
  );
}

export function Closing() {
  const t = useTranslations("landing");
  return (
    <section
      aria-labelledby="closing-title"
      className="relative isolate overflow-hidden bg-dusk text-sidebar-foreground"
    >
      <div className="absolute inset-0 -z-10">
        <FieldBackdrop isAlone />
        <div className="absolute inset-0 bg-linear-to-b from-dusk/70 to-dusk/10" />
      </div>
      <div
        className={cn(
          width,
          "flex min-h-[54rem] flex-col items-center gap-6 pt-24 pb-64 text-center",
        )}
      >
        <h2
          id="closing-title"
          data-reveal=""
          className="max-w-3xl text-hero font-semibold lg:text-display"
        >
          {t("closing.title")}
        </h2>
        <p className="max-w-xl text-lg text-sidebar-foreground/90">{t("closing.text")}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button
            asChild
            className="min-h-12 bg-wheat px-7 text-base font-semibold text-dusk hover:bg-wheat-tint md:min-h-12"
          >
            <Link href="/sign-up">
              {t("createAccount")}
              <ArrowRight aria-hidden className="rtl:rotate-180" />
            </Link>
          </Button>
          <Button
            asChild
            variant="ghost"
            className="min-h-12 border-sidebar-foreground/30 bg-dusk/60 px-7 text-base text-sidebar-foreground hover:bg-dusk md:min-h-12"
          >
            <Link href="/sign-in">{t("signIn")}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
