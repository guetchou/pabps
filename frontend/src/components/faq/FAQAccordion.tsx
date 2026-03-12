"use client";

import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQAccordionProps {
  items: FAQItem[];
}

export default function FAQAccordion({ items }: FAQAccordionProps) {
  if (!items || items.length === 0) {
    return (
      <p className="text-pabps-gray-500 text-center py-16">
        Aucune question disponible pour le moment.
      </p>
    );
  }

  return (
    <Accordion.Root type="multiple" className="space-y-3">
      {items.map((item, index) => (
        <Accordion.Item
          key={index}
          value={`item-${index}`}
          className="rounded-xl border border-pabps-gray-200 bg-white shadow-sm overflow-hidden data-[state=open]:border-pabps-blue-300"
        >
          <Accordion.Header>
            <Accordion.Trigger className="group flex w-full items-center justify-between gap-4 px-6 py-4 text-left font-semibold text-pabps-navy leading-snug hover:bg-pabps-navy-50 transition-colors data-[state=open]:bg-pabps-navy-50 data-[state=open]:text-pabps-navy">
              <span>{item.question}</span>
              <ChevronDown
                className="h-5 w-5 shrink-0 text-pabps-gray-400 transition-transform duration-300 group-data-[state=open]:rotate-180 group-data-[state=open]:text-pabps-blue-600"
                aria-hidden
              />
            </Accordion.Trigger>
          </Accordion.Header>

          <Accordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
            <div
              className="px-6 py-4 text-pabps-gray-700 leading-relaxed prose prose-sm max-w-none border-t border-pabps-gray-100"
              dangerouslySetInnerHTML={{ __html: item.answer }}
            />
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
