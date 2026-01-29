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
