import React, { useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import {
  FAQ_ITEMS,
  FEATURES_LIST,
  GOVT_JOB_EXAM_TIPS,
  HOW_TO_USE_STEPS,
  UNICODE_VS_BIJOY_ROWS,
} from '../data/seoContent';

export const SeoContentSection: React.FC = () => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <div className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl space-y-16 px-4 py-14 sm:px-6 lg:px-8">
        {/* 1. How to Use */}
        <section aria-labelledby="how-to-use-heading">
          <div className="max-w-2xl">
            <h2
              id="how-to-use-heading"
              className="text-2xl font-bold tracking-tight text-slate-900"
            >
              How to Use the Bangla Typing Test
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Designed for first-time learners and experienced typists alike. Start
              measuring your Unicode Bangla speed in four quick steps.
            </p>
          </div>

          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_TO_USE_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-5"
              >
                <span className="font-mono-tabular text-xs font-semibold text-teal-700">
                  {item.step}.
                </span>
                <h3 className="mt-1.5 text-base font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 2. How WPM, CPM and Accuracy Are Calculated */}
        <section aria-labelledby="formulas-heading">
          <div className="max-w-2xl">
            <h2
              id="formulas-heading"
              className="text-2xl font-bold tracking-tight text-slate-900"
            >
              How WPM, CPM and Accuracy Are Calculated
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Because Bangla words vary widely in character count and vowel signs, our
              calculator uses the standard 5-character word unit on Unicode grapheme
              clusters.
            </p>
          </div>

          <div className="mt-7 grid gap-5 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="text-base font-semibold text-slate-900">
                Words Per Minute (WPM)
              </h3>
              <p className="font-mono-tabular mt-3 rounded-lg bg-slate-50 px-3 py-2.5 text-xs font-medium text-teal-800 sm:text-sm">
                WPM = (Correct Characters ÷ 5) ÷ Elapsed Minutes
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Only accurately matched characters count toward your Net WPM, ensuring
                speed numbers always reflect clean typing.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="text-base font-semibold text-slate-900">
                Characters Per Minute (CPM)
              </h3>
              <p className="font-mono-tabular mt-3 rounded-lg bg-slate-50 px-3 py-2.5 text-xs font-medium text-teal-800 sm:text-sm">
                CPM = Correct Characters ÷ Elapsed Minutes
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Measures raw correct keystroke/grapheme output per minute—helpful for
                comparing progress across passages with dense conjuncts.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="text-base font-semibold text-slate-900">Accuracy (%)</h3>
              <p className="font-mono-tabular mt-3 rounded-lg bg-slate-50 px-3 py-2.5 text-xs font-medium text-teal-800 sm:text-sm">
                Accuracy = (Correct ÷ Total Typed) × 100
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Shows the percentage of typed characters that matched the passage
                without error. Fixing errors with Backspace improves your score.
              </p>
            </div>
          </div>
        </section>

        {/* 3. Bangla Typing for Govt Job & BCS Exams */}
        <section aria-labelledby="govt-exam-heading">
          <div className="max-w-2xl">
            <h2
              id="govt-exam-heading"
              className="text-2xl font-bold tracking-tight text-slate-900"
            >
              Bangla Typing Tips for Govt Job &amp; BCS Preparation
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Practical habits to build steady fluency for computer operator, office
              assistant, and administrative typing assessments.
            </p>
          </div>

          <div className="mt-7 grid gap-5 md:grid-cols-2">
            {GOVT_JOB_EXAM_TIPS.map((tip) => (
              <div
                key={tip.title}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-5"
              >
                <h3 className="text-base font-semibold text-slate-900">{tip.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {tip.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Unicode vs Bijoy Explanation */}
        <section aria-labelledby="unicode-bijoy-heading">
          <div className="max-w-2xl">
            <h2
              id="unicode-bijoy-heading"
              className="text-2xl font-bold tracking-tight text-slate-900"
            >
              Unicode Bangla vs. Bijoy Classic: Which One Should You Use?
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              This typing test runs on <strong>Unicode Bangla</strong>. Use Avro
              Keyboard, Windows built-in Bangla keyboard, Probhat, or Bijoy Bayanno set
              to Unicode mode.
            </p>
          </div>

          <div className="mt-7 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700">
                  <th className="px-4 py-3">Comparison Area</th>
                  <th className="px-4 py-3 text-teal-800">Unicode Bangla (This Tool)</th>
                  <th className="px-4 py-3">Bijoy Classic (ANSI)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {UNICODE_VS_BIJOY_ROWS.map((row) => (
                  <tr key={row.aspect}>
                    <td className="px-4 py-3.5 font-medium text-slate-900">
                      {row.aspect}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">{row.unicode}</td>
                    <td className="px-4 py-3.5 text-slate-600">{row.bijoy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 5. Features Grid */}
        <section aria-labelledby="features-heading">
          <div className="max-w-2xl">
            <h2
              id="features-heading"
              className="text-2xl font-bold tracking-tight text-slate-900"
            >
              Built for Accurate Bangla Typing Practice
            </h2>
          </div>

          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES_LIST.map((feature) => (
              <div
                key={feature.title}
                className="rounded-xl border border-slate-200 bg-white p-5"
              >
                <h3 className="text-base font-semibold text-slate-900">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 6. FAQ Accordion */}
        <section aria-labelledby="faq-heading">
          <div className="max-w-2xl">
            <h2
              id="faq-heading"
              className="text-2xl font-bold tracking-tight text-slate-900"
            >
              Frequently Asked Questions
            </h2>
          </div>

          <div className="mt-6 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
            {FAQ_ITEMS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              const panelId = `faq-panel-${idx}`;
              const btnId = `faq-button-${idx}`;
              return (
                <div key={faq.question}>
                  <h3>
                    <button
                      id={btnId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teal-700 sm:text-base"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-teal-700' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </h3>
                  {isOpen && (
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={btnId}
                      className="px-5 pb-4 text-sm leading-relaxed text-slate-600"
                    >
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* 7. Related / Explore Tools CTA */}
        <section
          aria-labelledby="explore-tools-heading"
          className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-8"
        >
          <div className="max-w-xl">
            <h2
              id="explore-tools-heading"
              className="text-xl font-bold text-slate-900"
            >
              Explore More Free Tools on Ai ToolsE
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Discover productivity utilities, writing helpers, and web tools curated on
              the Ai ToolsE directory.
            </p>
          </div>
          <a
            href="https://aitoolse.com/#tools"
            className="mt-4 inline-flex whitespace-nowrap shrink-0 items-center gap-1.5 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:mt-0"
          >
            Explorer Tools
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </section>
      </div>
    </div>
  );
};
