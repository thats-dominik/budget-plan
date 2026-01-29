-- Create categories table
-- Follows PRD: Categories are flat (no hierarchy in MVP).
-- Savings goals are normal categories with a target value (handled in budgets, not here).

CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for faster owner queries
CREATE INDEX IF NOT EXISTS categories_owner_id_idx ON categories(owner_id);

-- Enable Row Level Security
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only view their own categories
CREATE POLICY "Users can view own categories"
    ON categories
    FOR SELECT
    USING (auth.uid() = owner_id);

-- Policy: Users can only insert their own categories
CREATE POLICY "Users can insert own categories"
    ON categories
    FOR INSERT
    WITH CHECK (auth.uid() = owner_id);

-- Policy: Users can only update their own categories
CREATE POLICY "Users can update own categories"
    ON categories
    FOR UPDATE
    USING (auth.uid() = owner_id)
    WITH CHECK (auth.uid() = owner_id);

-- Policy: Users can only delete their own categories
CREATE POLICY "Users can delete own categories"
    ON categories
    FOR DELETE
    USING (auth.uid() = owner_id);
