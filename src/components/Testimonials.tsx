import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import GoogleReviews from "@/components/GoogleReviews";

const Testimonials = () => {
  return (
    <section className="border-b border-border bg-secondary py-20 lg:py-28" aria-labelledby="testimonials-heading">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading
          meta="Omdömen"
          id="testimonials-heading"
          title="Läs vad kunderna skriver — direkt på Google"
          className="mb-12"
        />

        <Reveal>
          <GoogleReviews className="!bg-background" />
        </Reveal>

        <div className="mt-10">
          <Link
            to="/recensioner"
            className="inline-flex items-center gap-2 text-[0.9375rem] font-semibold text-foreground underline decoration-1 underline-offset-4 hover:text-accent"
          >
            Mer om hur vi jobbar med omdömen <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
