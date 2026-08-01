import type { SignalVerdict } from "@/lib/indicators";

const STYLES: Record<SignalVerdict, string> = {
  BUY: "bg-gain/15 text-gain border-gain/40",
  SELL: "bg-loss/15 text-loss border-loss/40",
  HOLD: "bg-marigold/15 text-marigold border-marigold/40",
};

export default function SignalBadge({
  verdict,
  size = "md",
}: {
  verdict: SignalVerdict;
  size?: "sm" | "md" | "lg";
}) {
  const sizing =
    size === "lg"
      ? "text-sm px-3 py-1.5"
      : size === "sm"
      ? "text-[10px] px-1.5 py-0.5"
      : "text-xs px-2 py-1";
  return (
    <span
      className={`inline-flex items-center rounded-full border font-display font-semibold tracking-wide ${STYLES[verdict]} ${sizing}`}
    >
      {verdict}
    </span>
  );
}
