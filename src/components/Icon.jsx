const paths = {
  right: "M3 12h18m-7-7 7 7-7 7",
  left: "M21 12H3m7-7-7 7 7 7",
  arrow: "M5 19 19 5M6 5h13v13",
  down: "m6 9 6 6 6-6",
  close: "M5 5 19 19M5 19 19 5",
  menu: "M2 6h20M8 12h14M2 18h20",
  search: "M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Zm-2 6 6 6",
  play: "M6 3v18l14-9Z",
  pause: "M9 5v14m6-14v14",
  star: "m12 2 3 6.4 7 1-5 4.9 1.2 7L12 18l-6.2 3.3L7 14.3 2 9.4l7-1Z",
  trend: "m2 18 7-7 4 4 9-10M15 5h7v7",
  film: "M2 3h20v18H2zM6 3v18M18 3v18M2 9h4m12 0h4M2 15h4m12 0h4",
};

export default function Icon({ name, size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill={["play", "star"].includes(name) ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
