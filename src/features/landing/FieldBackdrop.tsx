import { cn } from "@/lib/utils";
import { seeded } from "./readTokens";

const HORIZON = 64;

const random = seeded(11);
const stalks = Array.from({ length: 46 }, (_, index) => ({
  x: index * 9.2 + random() * 6 - 8,
  height: 62 + random() * 46,
  lean: random() * 10 - 3,
  delay: -random() * 5,
}));

/** The sky, the sun and a drawn field. Phones and slow connections see only this. */
export function FieldBackdrop({ isAlone = false }: { isAlone?: boolean }) {
  return (
    <div aria-hidden className="absolute inset-0">
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,var(--dusk)_0%,var(--sidebar)_34%,color-mix(in_oklab,var(--sidebar),var(--wheat)_38%)_58%,color-mix(in_oklab,var(--sidebar),var(--wheat)_62%)_64%)]" />
      <div className="absolute top-[64%] left-[56%] rtl:left-[44%] size-[52rem] -translate-1/2 rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--wheat),transparent_25%)_0%,transparent_62%)]" />
      {/* On phones the sun would stand behind the text of the first screen. */}
      <div
        className={cn(
          "absolute top-[59%] left-[56%] rtl:left-[44%] size-32 -translate-1/2 rounded-full bg-wheat-tint opacity-90 blur-[2px]",
          !isAlone && "max-lg:hidden",
        )}
      />
      <svg
        viewBox="0 0 400 40"
        preserveAspectRatio="none"
        className="absolute inset-x-0 h-[9%] w-full fill-sidebar"
        style={{ bottom: `${100 - HORIZON}%` }}
      >
        <path d="M0 40V26C40 12 70 24 110 20S180 6 225 18s70 6 105-4 50 2 70 6V40Z" />
      </svg>
      <div
        className="absolute inset-x-0 bottom-0 overflow-hidden bg-[linear-gradient(to_bottom,color-mix(in_oklab,var(--sidebar),var(--wheat)_22%),var(--dusk)_70%)]"
        style={{ top: `${HORIZON}%` }}
      >
        <svg
          viewBox="0 0 400 140"
          preserveAspectRatio="xMidYMax slice"
          className="absolute inset-0 size-full"
          fill="none"
        >
          {Array.from({ length: 21 }, (_, index) => (
            <path
              key={index}
              d={`M${200 + (index - 10) * 14} 0 ${200 + (index - 10) * 90} 140`}
              className="stroke-secondary-action"
              strokeWidth="2"
              opacity="0.35"
            />
          ))}
        </svg>
      </div>
      {/* Taller than the field on wide screens, so the ears stand against the sky. */}
      <div className="absolute inset-x-0 bottom-0" style={{ top: `${HORIZON}%` }}>
        {/* The 3D field covers these on larger screens. */}
        <svg
          viewBox="0 0 400 140"
          preserveAspectRatio="xMidYMax slice"
          className={cn(
            "absolute inset-0 size-full overflow-visible",
            !isAlone && "lg:hidden",
          )}
          fill="none"
        >
          <g>
            {stalks.map(({ x, height, lean, delay }) => (
              <g key={x} className="animate-sway" style={{ animationDelay: `${delay}s` }}>
                <path
                  d={`M${x} 146Q${x} ${146 - height / 2} ${x + lean} ${146 - height}`}
                  className="stroke-secondary-action"
                  strokeWidth="1.4"
                />
                <ellipse
                  cx={x + lean * 1.12}
                  cy={140 - height}
                  rx="2.6"
                  ry="9"
                  transform={`rotate(${lean * 1.6} ${x + lean} ${140 - height})`}
                  className="fill-wheat"
                />
              </g>
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
}
