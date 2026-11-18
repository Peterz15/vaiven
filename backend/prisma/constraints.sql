-- Vaivén — constraints que Prisma no puede expresar.
-- Añadir al final de la primera migración generada con `prisma migrate dev --create-only`.

-- Saldo nunca negativo en cuentas de usuario (PRD RN-08)
ALTER TABLE "Account"
  ADD CONSTRAINT account_user_balance_non_negative
  CHECK (kind <> 'USER' OR "balanceMinor" >= 0);

-- Montos de asientos siempre positivos
ALTER TABLE "LedgerEntry"
  ADD CONSTRAINT ledger_amount_positive CHECK ("amountMinor" > 0);

-- Un asiento no puede debitar y acreditar la misma cuenta
ALTER TABLE "LedgerEntry"
  ADD CONSTRAINT ledger_distinct_accounts CHECK ("debitAccountId" <> "creditAccountId");

-- Inmutabilidad de LedgerEntry y AuditLog
CREATE FUNCTION forbid_mutation() RETURNS trigger AS $$
BEGIN RAISE EXCEPTION '% is append-only', TG_TABLE_NAME; END $$ LANGUAGE plpgsql;
CREATE TRIGGER ledger_entry_immutable BEFORE UPDATE OR DELETE ON "LedgerEntry"
  FOR EACH ROW EXECUTE FUNCTION forbid_mutation();
CREATE TRIGGER audit_log_immutable BEFORE UPDATE OR DELETE ON "AuditLog"
  FOR EACH ROW EXECUTE FUNCTION forbid_mutation();
