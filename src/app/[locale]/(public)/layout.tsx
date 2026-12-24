import { SkipLink } from "@/components/shell/SkipLink";
import { Footer } from "@/features/landing/Footer";
import { LandingHeader } from "@/features/landing/LandingHeader";

export default function PublicLayout({ children }: LayoutProps<"/[locale]">) {
  return (
    <>
      <SkipLink />
      <LandingHeader />
      <main id="content" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer />
    </>
  );
}
