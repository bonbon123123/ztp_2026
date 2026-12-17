import { formatPrice, splitPrice } from "../lib/money";

// Cena jak na cenówce: duże złote, podniesione mniejsze grosze, pod nimi "zł".
const SIZES = {
  xl: { zl: "text-[66px]", gr: "text-[30px]", cur: "text-[15px]" },
  lg: { zl: "text-[52px]", gr: "text-[24px]", cur: "text-[13px]" },
  md: { zl: "text-[38px]", gr: "text-[18px]", cur: "text-[11px]" },
};

export function PriceTag({ value, size = "xl", struck = false }: { value: number; size?: keyof typeof SIZES; struck?: boolean }) {
  const { zl, gr } = splitPrice(value);
  const s = SIZES[size];
  return (
    <span className="inline-flex items-start font-display font-bold leading-[0.9] tracking-[-0.01em]">
      <span className="sr-only">{formatPrice(value)}</span>
      <span aria-hidden="true" className={`${s.zl} ${struck ? "line-through decoration-[3px]" : ""}`}>
        {zl}
      </span>
      <span aria-hidden="true" className="ml-1 flex flex-col items-start pt-[0.1em]">
        <span className={`${s.gr} leading-none underline decoration-2 underline-offset-2`}>{gr}</span>
        <span className={`${s.cur} mt-0.5 uppercase leading-none tracking-[0.06em]`}>zł</span>
      </span>
    </span>
  );
}
