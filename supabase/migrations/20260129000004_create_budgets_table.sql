-- Create budgets table
-- Follows PRD: Budgets are target values only (not tied to available money).
-- Negative budgets are allowed. No ready-to-assign logic.

CREATE TABLE IF NOT EXISTS budgets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    target_amount NUMERIC(19,4) NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    -- Ensure period_start is before or equal to period_end
    CONSTRAINT budgets_period_valid CHECK (period_start <= period_end),

    -- Ensure one budget per category per period per user
    CONSTRAINT budgets_unique_category_period UNIQUE (owner_id, category_id, period_start, period_end)
);

-- Index for faster owner queries
CREATE INDEX IF NOT EXISTS budgets_owner_id_idx ON budgets(owner_id);

-- Index for faster category queries
CREATE INDEX IF NOT EXISTS budgets_category_id_idx ON budgets(category_id);

-- Index for period-based queries
CREATE INDEX IF NOT EXISTS budgets_period_idx ON budgets(period_start, period_end);

-- Enable Row Level Security
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only view their own budgets
CREATE POLICY "Users can view own budgets"
    ON budgets
    FOR SELECT
    USING (auth.uid() = owner_id);

-- Policy: Users can only insert their own budgets
CREATE POLICY "Users can insert own budgets"
    ON budgets
    FOR INSERT
    WITH CHECK (auth.uid() = owner_id);

-- Policy: Users can only update their own budgets
CREATE POLICY "Users can update own budgets"
    ON budgets
    FOR UPDATE
    USING (auth.uid() = owner_id)
    WITH CHECK (auth.uid() = owner_id);

-- Policy: Users can only delete their own budgets
CREATE POLICY "Users can delete own budgets"
    ON budgets
    FOR DELETE
    USING (auth.uid() = owner_id);
