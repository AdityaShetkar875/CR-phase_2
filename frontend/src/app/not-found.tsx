import { NeedlecastMark } from "@/components/brand/mark";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col justify-center px-4 py-16">
      <div className="section-card mx-auto w-full max-w-2xl !p-8 sm:!p-12">
        <div className="mb-6 flex items-center gap-3 text-ink">
          <NeedlecastMark className="h-7 w-7" />
          <span className="nc-eyebrow">Page not found</span>
        </div>
        <h1 className="nc-display m-0 mb-4 text-[clamp(2rem,4vw,3rem)] text-ink">
          This page doesn&apos;t exist.
        </h1>
        <p className="text-muted mb-8 max-w-lg">
          Go back to the landing page or open the dashboard.
        </p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/" variant="primary">
            Landing page
          </ButtonLink>
          <ButtonLink href="/overview" variant="secondary">
            Open dashboard
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
