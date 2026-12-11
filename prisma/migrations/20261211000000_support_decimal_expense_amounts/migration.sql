-- Enable decimal precision for expense amounts.
-- Preserve all existing expense records.

ALTER TABLE "public"."Expense"
ALTER COLUMN "amount"
TYPE DECIMAL(14, 2)
USING "amount"::DECIMAL(14, 2);