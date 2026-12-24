import Image from "next/image";
import Link from "next/link";

function Brand({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`w-fit rounded-md text-2xl font-bold text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 ${className}`}
    >
      Health<span className="text-blue-700">Queue</span>
    </Link>
  );
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-dvh bg-white text-slate-900 lg:grid-cols-2">
      {/* Reception scene, large screens only */}
      <aside className="relative hidden overflow-hidden bg-blue-100 lg:flex lg:flex-col">
        <div className="relative z-10 px-12 pt-10 xl:px-16">
          <Brand />
          <p className="mt-12 max-w-md text-5xl leading-[1.1] font-bold tracking-tight text-balance text-blue-950">
            Your visit starts before the front desk.
          </p>
          <p className="mt-5 max-w-sm text-lg leading-relaxed text-blue-950/75">
            Choose a doctor, pick a time that suits you, and keep every
            appointment in one place.
          </p>
        </div>

        {/* The floor sits behind the desk so the characters stand on it */}
        <div className="relative mt-auto flex justify-center px-8 pt-10">
          <div className="absolute inset-x-0 bottom-0 h-28 bg-blue-200" />
          <Image
            src="/signin.png"
            alt=""
            width={722}
            height={482}
            priority
            className="relative h-auto w-full max-w-xl"
          />
        </div>
      </aside>

      <main className="flex flex-col px-6 py-8 sm:px-10">
        <Brand className="lg:hidden" />
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm">{children}</div>
        </div>
      </main>
    </div>
  );
}
