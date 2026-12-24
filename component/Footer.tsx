import { getSessionUser } from "@/utils/getUserWithRole";
import Link from "next/link";
import styles from "./Footer.module.css";

const LINK =
  "rounded underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-950";

// "rest" is where a cloud or petal stays when the device is set to reduce motion
const CLOUDS = [
  { top: 5, width: 15, seconds: 80, delay: 30, rest: 12 },
  { top: 19, width: 10, seconds: 110, delay: 95, rest: 78 },
  { top: 11, width: 12, seconds: 95, delay: 58, rest: 50 },
];

// The tall flower catches the most wind. Each one leans from its own stem
const FLOWERS = [
  { name: "flower-tall", origin: "59% 100%", lean: 4.5, seconds: 4.5 },
  { name: "flower-small", origin: "26% 100%", lean: 5, seconds: 3.6 },
  { name: "flower-front", origin: "75% 100%", lean: 2, seconds: 5.5 },
];

// Many start left of the screen, because the breeze carries them right
const PETALS = [
  { left: -58, size: 26, seconds: 22, delay: 3, rest: 34 },
  { left: -46, size: 18, seconds: 28, delay: 17, rest: 62 },
  { left: -35, size: 32, seconds: 18, delay: 11, rest: 14 },
  { left: -24, size: 20, seconds: 25, delay: 22, rest: 78 },
  { left: -13, size: 28, seconds: 20, delay: 6, rest: 8 },
  { left: -2, size: 16, seconds: 30, delay: 14, rest: 70 },
  { left: 9, size: 30, seconds: 17, delay: 1, rest: 20 },
  { left: 21, size: 22, seconds: 24, delay: 19, rest: 44 },
  { left: 33, size: 34, seconds: 19, delay: 9, rest: 12 },
  { left: 47, size: 20, seconds: 27, delay: 25, rest: 26 },
  { left: 61, size: 28, seconds: 21, delay: 15, rest: 6 },
  { left: 76, size: 24, seconds: 23, delay: 7, rest: 30 },
];

const picture = (name: string) => `url(/footer/${name}.svg)`;

// A negative delay means the movement is already under way when the page opens
const timing = (seconds: number, delay: number) => ({
  animationDuration: `${seconds}s`,
  animationDelay: `-${delay}s`,
});

/** Sky, clouds, flowers and petals, all moving from left to right. */
function Scene() {
  return (
    <div aria-hidden="true" className={styles.scene}>
      {CLOUDS.map((cloud) => (
        <div
          key={cloud.top}
          className={styles.cloud}
          style={
            {
              top: `${cloud.top}%`,
              width: `max(${cloud.width}vw, ${cloud.width * 8}px)`,
              backgroundImage: picture("cloud"),
              "--rest": `${cloud.rest}%`,
              ...timing(cloud.seconds, cloud.delay),
            } as React.CSSProperties
          }
        />
      ))}
      <div
        className={`${styles.bank} ${styles.bankBack}`}
        style={{ backgroundImage: picture("clouds-back") }}
      />
      <div
        className={`${styles.bank} ${styles.bankFront}`}
        style={{ backgroundImage: picture("clouds-front") }}
      />
      <div className={styles.mist} />
      {FLOWERS.map((flower, index) => (
        <div
          key={flower.name}
          className={styles.flower}
          style={
            {
              backgroundImage: picture(flower.name),
              transformOrigin: flower.origin,
              "--lean": `${flower.lean}deg`,
              ...timing(flower.seconds, index),
            } as React.CSSProperties
          }
        />
      ))}
      {PETALS.map((petal) => (
        <span
          key={petal.left}
          className={styles.petal}
          style={
            {
              left: `${petal.left}%`,
              width: petal.size,
              "--rest": `${petal.rest}%`,
              ...timing(petal.seconds, petal.delay),
            } as React.CSSProperties
          }
        >
          <svg
            viewBox="-12 -7 25 14"
            className={styles.petalTurn}
            style={{ animationDelay: `-${petal.delay}s` }}
          >
            <path d="M-11 2C-6-7 6-8 12-3C7 5-4 7-11 2Z" />
          </svg>
        </span>
      ))}
    </div>
  );
}

/** A closing section that fills the screen. */
export default async function Footer() {
  const user = await getSessionUser();

  return (
    <footer className="relative isolate min-h-svh overflow-hidden bg-[#9cc3dc] text-blue-950">
      <Scene />
      {/* On tall screens the flowers reach the middle, so the text sits above */}
      <div className="flex min-h-svh flex-col items-center px-4 pt-20 text-center sm:px-6 lg:landscape:justify-center lg:landscape:pt-0">
        <p className="text-5xl font-bold tracking-tight sm:text-7xl xl:text-8xl">
          Health Queue
        </p>
        <nav
          aria-label="Footer"
          className="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-3 text-lg font-medium sm:text-xl"
        >
          <Link href="/appointment" className={LINK}>
            Book an appointment
          </Link>
          {/* About is for visitors who have not logged in */}
          {!user && (
            <Link href="/about" className={LINK}>
              About us
            </Link>
          )}
        </nav>
      </div>
    </footer>
  );
}
