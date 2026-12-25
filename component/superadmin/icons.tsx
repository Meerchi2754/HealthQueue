import styles from "./panel.module.css";

const PATHS = {
  home: "M2.5 6.6 8 2.2l5.5 4.4v6.1a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1zM6 11h4",
  clinic:
    "M3 13.7V3.3a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v10.4M1.7 13.7h12.6M8 4.7v3.6M6.2 6.5h3.6M6.5 13.7v-2.4h3v2.4",
  doctor:
    "M4 2.3H3v3.4a3 3 0 0 0 6 0V2.3H8M6 8.7v1.5a3.4 3.4 0 0 0 6.8 0V8.9M12.8 8.9a1.4 1.4 0 1 0 0-2.8 1.4 1.4 0 0 0 0 2.8z",
  patients:
    "M6 7.7a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2zM1.6 13.5a4.4 4.4 0 0 1 8.8 0M10.7 2.8a2.6 2.6 0 0 1 0 4.6M12.2 9.8a4.4 4.4 0 0 1 2.2 3.7",
  calendar:
    "M3 3.4h10a1 1 0 0 1 1 1v8.3a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V4.4a1 1 0 0 1 1-1zM2 6.7h12M5.3 2v2.4M10.7 2v2.4",
  chart: "M2 2v11a.8.8 0 0 0 .8.8H14M5.2 11V7.5M8 11V4M10.8 11V6M13.4 11V3",
  shield:
    "M8 1.9l5 1.8v3.9c0 3-2.1 5.4-5 6.5-2.9-1.1-5-3.5-5-6.5V3.7zM5.9 8l1.5 1.5 2.8-2.9",
  grid: "M3 2.5h10a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zM2 6.2h12M2 9.8h12M8 2.5v11",
  key: "M5.5 13.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM7.7 8.3l5.8-5.8M10.7 5.3l2 2",
  logout: "M6 13.7H3.3a1 1 0 0 1-1-1V3.3a1 1 0 0 1 1-1H6M10.5 11l3-3-3-3M13.5 8H6",
  upDown: "M5 6l3-3 3 3M5 10l3 3 3-3",
  menu: "M2.5 4.5h11M2.5 8h11M2.5 11.5h11",
};

export type IconName = keyof typeof PATHS;

export default function Icon({ name }: { name: IconName }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={styles.icon}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
