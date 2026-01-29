-- Create transactions table
-- Follows PRD: Transactions are the source of truth.
-- Every transaction is manually entered, no implicit status.

CREATE TABLE IF NOT EXISTS transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    date DATE NOT NULL,
    payee TEXT,
    inflow NUMERIC(19, 4) NOT NULL DEFAULT 0,
    outflow NUMERIC(19, 4) NOT NULL DEFAULT 0,
    note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for faster owner queries
CREATE INDEX IF NOT EXISTS transactions_owner_id_idx ON transactions(owner_id);

-- Index for faster account queries
CREATE INDEX IF NOT EXISTS transactions_account_id_idx ON transactions(account_id);

-- Index for faster category queries
CREATE INDEX IF NOT EXISTS transactions_category_id_idx ON transactions(category_id);

-- Index for faster date-range queries
CREATE INDEX IF NOT EXISTS transactions_date_idx ON transactions(date);

-- Enable Row Level Security
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only view their own transactions
CREATE POLICY "Users can view own transactions"
    ON transactions
    FOR SELECT
    USING (auth.uid() = owner_id);

-- Policy: Users can only insert their own transactions
CREATE POLICY "Users can insert own transactions"
    ON transactions
    FOR INSERT
    WITH CHECK (auth.uid() = owner_id);

-- Policy: Users can only update their own transactions
CREATE POLICY "Users can update own transactions"
    ON transactions
    FOR UPDATE
    USING (auth.uid() = owner_id)
    WITH CHECK (auth.uid() = owner_id);

-- Policy: Users can only delete their own transactions
CREATE POLICY "Users can delete own transactions"
    ON transactions
    FOR DELETE
    USING (auth.uid() = owner_id);
