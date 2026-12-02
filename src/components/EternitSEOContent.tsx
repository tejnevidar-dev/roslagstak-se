import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { eternitFaqs, eternitLocal, eternitSections, ETERNIT_FAQ_HEADING } from "@/data/eternit-content";

/** Texten ligger i src/data/eternit-content.ts (delas med den statiska HTML:en). */
const EternitSEOContent = () => {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: eternitFaqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <>
      {/* Extended SEO content */}
      <div className="mb-16 max-w-3xl">
        {eternitSections.map((section) => (
          <div key={section.heading}>
            {section.level === 2 ? (
              <h2 className="mb-5 text-balance text-[clamp(1.5rem,1.25rem+1vw,2rem)] text-foreground">{section.heading}</h2>
            ) : (
              <h3 className="mb-3 mt-10 text-[1.25rem] leading-snug text-foreground">{section.heading}</h3>
            )}
            {section.paragraphs.map((p) => (
              <p key={p} className="mb-4 text-[1.0625rem] leading-[1.75] text-foreground">
                {p}
              </p>
            ))}
          </div>
        ))}
      </div>

      {/* FAQ section with JSON-LD */}
      <div className="mb-16 max-w-3xl">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
        <h2 className="mb-6 text-balance text-[clamp(1.5rem,1.25rem+1vw,2rem)] text-foreground">{ETERNIT_FAQ_HEADING}</h2>
        <Accordion type="single" collapsible className="border-t-2 border-foreground">
          {eternitFaqs.map((faq, index) => (
            <AccordionItem
              key={index}
              value={`eternit-faq-${index}`}
              className="border-b border-border"
            >
              <AccordionTrigger className="py-5 text-left text-[1.0625rem] font-semibold text-foreground hover:text-accent hover:no-underline">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="pb-5 text-[1rem] leading-[1.7] text-muted-foreground">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>

      {/* Extra internal links specific to eternit */}
      <div className="border-t-2 border-accent bg-background p-6 lg:p-8">
        <h2 className="mb-3 text-[1.375rem] leading-snug text-foreground">{eternitLocal.heading}</h2>
        <p className="mb-6 max-w-[68ch] text-[1rem] leading-[1.7] text-muted-foreground">{eternitLocal.text}</p>
        <div className="grid border-t border-border sm:grid-cols-3 sm:gap-x-8">
          {eternitLocal.links.map((l) => (
            <Link key={l.to} to={l.to} className="flex items-center justify-between gap-3 border-b border-border py-3 text-[0.9375rem] font-medium text-foreground transition-colors hover:text-accent">
              {l.label}
              <ArrowRight className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </div>
    </>
  );
};

export default EternitSEOContent;
