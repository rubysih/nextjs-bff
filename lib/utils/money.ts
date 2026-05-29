import type { Money } from "@/lib/domain/product";

const formatterCache = new Map<string, Intl.NumberFormat>();

function getFormatter(currency: string): Intl.NumberFormat {
  let formatter = formatterCache.get(currency);
  if (!formatter) {
    formatter = new Intl.NumberFormat("zh-TW", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    });
    formatterCache.set(currency, formatter);
  }
  return formatter;
}

export function formatMoney(money: Money): string {
  return getFormatter(money.currency).format(money.amount);
}
