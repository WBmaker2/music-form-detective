interface IconProps {
  readonly size?: number;
}

export function CheckIcon({ size = 16 }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      className="mfd-icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m5 12 4 4L19 6" />
    </svg>
  );
}

export function ArrowIcon({ direction, size = 18 }: IconProps & { readonly direction: "left" | "right" }) {
  const path = direction === "left" ? "M19 12H5m7-7-7 7 7 7" : "M5 12h14m-7-7 7 7-7 7";
  return (
    <svg
      aria-hidden="true"
      className="mfd-icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}
