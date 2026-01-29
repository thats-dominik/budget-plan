# Supabase Schema

This directory contains SQL migrations for the Budget Planner database.

## Applying Migrations

Migrations should be applied to your Supabase project via the Supabase Dashboard SQL Editor or using the Supabase CLI:

```bash
# Using Supabase CLI
supabase db push
```

Or manually in the Supabase Dashboard:
1. Go to SQL Editor
2. Paste the migration content
3. Run the query

## Schema Overview

### accounts

Stores user accounts (bank accounts, cash, investments, etc.).

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| owner_id | UUID | References auth.users(id), owner of the account |
| name | TEXT | Display name of the account |
| parent_id | UUID | Optional parent account for hierarchy (self-reference) |
| created_at | TIMESTAMPTZ | Creation timestamp |

**Design notes:**
- All accounts are technically identical (no account types)
- Hierarchy is user-defined via parent_id
- Unlimited nesting is allowed
- RLS ensures users can only access their own accounts

### categories

Stores user categories for organizing transactions and budgets.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| owner_id | UUID | References auth.users(id), owner of the category |
| name | TEXT | Display name of the category |
| created_at | TIMESTAMPTZ | Creation timestamp |

**Design notes:**
- Categories are flat (no hierarchy in MVP)
- Savings goals are normal categories with a target value (handled in budgets table)
- RLS ensures users can only access their own categories

### transactions

Stores user transactions (the source of truth for all financial data).

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| owner_id | UUID | References auth.users(id), owner of the transaction |
| account_id | UUID | References accounts(id), the account for this transaction |
| category_id | UUID | Optional references categories(id), the category for this transaction |
| date | DATE | Transaction date |
| payee | TEXT | Optional payee/recipient name |
| inflow | NUMERIC(19,4) | Amount coming in (default 0) |
| outflow | NUMERIC(19,4) | Amount going out (default 0) |
| note | TEXT | Optional note/memo |
| created_at | TIMESTAMPTZ | Creation timestamp |

**Design notes:**
- Transactions are the single source of truth
- Every transaction is manually entered (no auto-import in MVP)
- No implicit status (cleared, uncleared, reconciled)
- category_id is optional to allow uncategorized transactions
- Deleting an account cascades to delete its transactions
- Deleting a category sets category_id to NULL (preserves transactions)
- RLS ensures users can only access their own transactions

### budgets

Stores budget targets per category and period.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| owner_id | UUID | References auth.users(id), owner of the budget |
| category_id | UUID | References categories(id), the category being budgeted |
| period_start | DATE | Start date of the budget period |
| period_end | DATE | End date of the budget period |
| target_amount | NUMERIC(19,4) | Target budget amount (negative allowed) |
| created_at | TIMESTAMPTZ | Creation timestamp |

**Design notes:**
- Budgets are target values only (not tied to available money)
- Negative budgets are allowed
- No "ready to assign" or envelope logic
- One budget per category per period per user (enforced by unique constraint)
- period_start must be <= period_end (enforced by check constraint)
- Deleting a category cascades to delete its budgets
- RLS ensures users can only access their own budgets
