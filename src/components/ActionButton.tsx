import type { ButtonHTMLAttributes } from "react";

interface ActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "ghost";
  pulse?: boolean;
}

export function ActionButton({ variant = "primary", pulse = false, className, ...rest }: ActionButtonProps) {
  const classes = [
    "mfd-button",
    variant === "primary" ? "mfd-button-primary" : "mfd-button-ghost",
    pulse ? "gi-pulse" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
  return <button type="button" className={classes} {...rest} />;
}
