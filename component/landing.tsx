import Footer from "@/component/Footer";
import { CANCEL_HOURS } from "@/utils/cancelRule";
import { jsonLd } from "@/utils/seo";
import { Instrument_Serif } from "next/font/google";
import Image from "next/image";
import Link from "next/link";

// Only for the highlighted words in the main heading
const accentFont = Instrument_Serif({
  weight: "400",
  style: "italic",
  subsets: ["latin"],
});

const STEPS = [
  {
    title: "Choose a doctor and time",
    text: "See who is available over the next two weeks and pick a free time.",
  },
  {
    title: "Pay online or at the clinic",
    text: "Pay when you book, or choose cash and pay when you arrive.",
  },
  {
    title: "Get your confirmation",
    text: "The clinic confirms your visit. Check its status in your history.",
  },
];

const QUESTIONS = [
  {
    question: "Can I cancel an appointment?",
    answer: `Yes, up to ${CANCEL_HOURS} hours before your visit, from your history page. If you have already paid, the clinic refunds you in full.`,
  },
  {
    question: "Do I have to pay online?",
    answer: "No. Choose cash when you book and pay at the clinic instead.",
  },
  {
    question: "Can I book for someone else?",
    answer:
      "Yes. Enter the name of the person who will see the doctor when you book.",
  },
  {
    question: "How far ahead can I book?",
    answer:
      "Up to two weeks. You can have three upcoming appointments at a time.",
  },
];

const FAQ = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: QUESTIONS.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
};

export default function Landing() {
  return (
    <div className="bg-white text-slate-900">
      <script {...jsonLd(FAQ)} />
      <main>
        <section className="bg-blue-50">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-12 pb-10 sm:px-6 md:grid-cols-[1.15fr_1fr] md:gap-12 md:pt-6 md:pb-12">
            <div className="md:py-16">
              <h1 className="text-5xl leading-[1.05] font-bold tracking-tight text-balance lg:text-7xl">
                Skip the waiting{" "}
                <span
                  className={`${accentFont.className} text-[1.1em] leading-none font-normal whitespace-nowrap text-blue-700`}
                >
                  room queue
                </span>
                .
              </h1>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-slate-700">
                Book a set time with a doctor at your clinic, and arrive when it
                is your turn.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/appointment"
                  className="flex h-12 items-center rounded-xl bg-blue-700 px-6 font-medium text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                  Book an appointment
                </Link>
                <Link
                  href="#how-it-works"
                  className="flex h-12 items-center rounded-xl border border-blue-300 px-6 font-medium text-blue-800 transition-colors hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                  How it works
                </Link>
              </div>
            </div>

            {/* The doctor leaps out of a circle */}
            <div className="relative mx-auto flex w-full max-w-md items-center justify-center">
              <div className="absolute aspect-square w-4/5 rounded-full bg-blue-200 md:w-full" />
              <Image
                src="/hero.png"
                alt=""
                width={383}
                height={651}
                priority
                className="relative h-[26rem] w-auto md:h-[32rem] lg:h-[36rem]"
              />
            </div>
          </div>
        </section>

        <section
          id="how-it-works"
          className="mx-auto grid max-w-6xl scroll-mt-6 items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 md:gap-16 md:py-24"
        >
          <Image
            src="/signin.png"
            alt=""
            width={722}
            height={482}
            className="h-auto w-full"
          />
          <div>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Booked in three steps
            </h2>
            <ol className="mt-8 flex flex-col gap-7">
              {STEPS.map((step, index) => (
                <li key={step.title} className="flex gap-5">
                  <span
                    aria-hidden="true"
                    className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blue-700 font-bold text-white tabular-nums"
                  >
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-xl font-bold">{step.title}</h3>
                    <p className="mt-1 leading-relaxed text-slate-600">
                      {step.text}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-8 px-4 pb-16 sm:px-6 md:grid-cols-[1fr_1.6fr] md:gap-16 md:pb-24">
          <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Before you book
          </h2>
          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {QUESTIONS.map(({ question, answer }) => (
              <details key={question} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-medium hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-700 [&::-webkit-details-marker]:hidden">
                  {question}
                  <span
                    aria-hidden="true"
                    className="text-2xl leading-none text-blue-700 transition-transform group-open:rotate-45 motion-reduce:transition-none"
                  >
                    +
                  </span>
                </summary>
                <p className="max-w-prose pb-5 leading-relaxed text-slate-600">
                  {answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
