-- Create accounts table
-- Follows PRD: All accounts are technically identical, no account types.
-- Hierarchy is user-defined through parent_id (unlimited nesting allowed).

CREATE TABLE IF NOT EXISTS accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    parent_id UUID REFERENCES accounts(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for faster owner queries
CREATE INDEX IF NOT EXISTS accounts_owner_id_idx ON accounts(owner_id);

-- Index for faster parent lookups (hierarchy traversal)
CREATE INDEX IF NOT EXISTS accounts_parent_id_idx ON accounts(parent_id);

-- Enable Row Level Security
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only view their own accounts
CREATE POLICY "Users can view own accounts"
    ON accounts
    FOR SELECT
    USING (auth.uid() = owner_id);

-- Policy: Users can only insert their own accounts
CREATE POLICY "Users can insert own accounts"
    ON accounts
    FOR INSERT
    WITH CHECK (auth.uid() = owner_id);

-- Policy: Users can only update their own accounts
CREATE POLICY "Users can update own accounts"
    ON accounts
    FOR UPDATE
    USING (auth.uid() = owner_id)
    WITH CHECK (auth.uid() = owner_id);

-- Policy: Users can only delete their own accounts
CREATE POLICY "Users can delete own accounts"
    ON accounts
    FOR DELETE
    USING (auth.uid() = owner_id);
