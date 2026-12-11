
import { Prisma } from "@prisma/client";

/**
 * Sums stored amounts in decimal arithmetic
 * before serializing.
 */
export function sumExpenseAmounts(
  expenses: readonly {
    amount: Prisma.Decimal;
  }[],
): number {
  return expenses
    .reduce(
      (total, expense) =>
        total.plus(expense.amount),
      new Prisma.Decimal(0),
    )
    .toNumber();
}
