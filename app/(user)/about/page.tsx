import Footer from "@/component/Footer";
import { publicPage } from "@/utils/seo";
import Image from "next/image";
import Link from "next/link";

const AUDIENCES = [
  {
    title: "For patients",
    points: [
      "Find a doctor by name or speciality",
      "Book any free time in the next two weeks",
      "Pay online or in cash at the clinic",
      "Follow every appointment in your history",
    ],
  },
  {
    title: "For clinics",
    points: [
      "Confirm or cancel appointments in one list",
      "Add doctors and set their hours and fees",
      "Record cash payments at the desk",
      "Never book the same time twice",
    ],
  },
];

export const metadata = publicPage(
  "/about",
  "About",
  "Health Queue brings patients and their clinic together: patients book the time that suits them, and the clinic sees every visit before the day begins.",
);

export default function AboutPage() {
  return (
    <>
      <main className="mx-auto max-w-6xl px-4 py-10 text-slate-900 sm:px-6">
        <section className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
          <div>
            <h1 className="text-4xl leading-[1.1] font-bold tracking-tight text-balance sm:text-5xl">
              About HealthQueue
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-slate-600">
              HealthQueue brings patients and their clinic together in one place.
              Patients book the time that suits them, and the clinic sees every
              visit before the day begins.
            </p>
            <Link
              href="/appointment"
              className="mt-8 inline-flex h-12 items-center rounded-xl bg-blue-700 px-6 font-medium text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              Book an appointment
            </Link>
          </div>

          {/* The floor sits behind the desk so the characters stand on it */}
          <div className="relative overflow-hidden rounded-3xl bg-blue-100 px-6 pt-10">
            <div className="absolute inset-x-0 bottom-0 h-1/5 bg-blue-200" />
            <Image
              src="/signin.png"
              alt=""
              width={722}
              height={482}
              priority
              className="relative h-auto w-full"
            />
          </div>
        </section>

        <section className="grid gap-10 py-16 md:grid-cols-2 md:gap-12">
          {AUDIENCES.map((audience) => (
            <div key={audience.title}>
              <h2 className="text-2xl font-bold tracking-tight">
                {audience.title}
              </h2>
              <ul className="mt-4 divide-y divide-slate-200 border-y border-slate-200">
                {audience.points.map((point) => (
                  <li key={point} className="py-3.5 text-slate-700">
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      </main>
      <Footer />
    </>
  );
}
