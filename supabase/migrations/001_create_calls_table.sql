-- Create calls table
CREATE TABLE IF NOT EXISTS calls (
  id TEXT PRIMARY KEY,
  call_id TEXT NOT NULL UNIQUE,
  agent TEXT NOT NULL,
  type TEXT NOT NULL,
  environment TEXT,
  call_start_time TIMESTAMPTZ NOT NULL,
  duration_sec DECIMAL(10,3) NOT NULL,
  audio_url TEXT,
  outcome TEXT CHECK (outcome IN ('success', 'failure', 'abandoned')),
  qa_score_human DECIMAL(3,1) CHECK (qa_score_human >= 0 AND qa_score_human <= 10),
  qa_notes_human TEXT,
  qa_score_llm DECIMAL(3,2) CHECK (qa_score_llm >= 0 AND qa_score_llm <= 1),
  qa_notes_llm TEXT,
  evaluation_date TIMESTAMPTZ,
  summary_text TEXT,
  transcript_text TEXT,
  ended_reason TEXT,
  customer_phone TEXT,
  customer_name TEXT,
  insurance TEXT,
  dob TEXT,
  call_reason TEXT,
  call_ended_time TIMESTAMPTZ,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_calls_agent ON calls(agent);
CREATE INDEX IF NOT EXISTS idx_calls_type ON calls(type);
CREATE INDEX IF NOT EXISTS idx_calls_environment ON calls(environment);
CREATE INDEX IF NOT EXISTS idx_calls_outcome ON calls(outcome);
CREATE INDEX IF NOT EXISTS idx_calls_call_start_time ON calls(call_start_time);
CREATE INDEX IF NOT EXISTS idx_calls_evaluation_date ON calls(evaluation_date);
CREATE INDEX IF NOT EXISTS idx_calls_qa_score_human ON calls(qa_score_human);
CREATE INDEX IF NOT EXISTS idx_calls_qa_score_llm ON calls(qa_score_llm);

-- Create a function to automatically update the updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_calls_updated_at 
    BEFORE UPDATE ON calls 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security (RLS)
ALTER TABLE calls ENABLE ROW LEVEL SECURITY;

-- Create policies for RLS
-- Allow all operations for authenticated users (you can customize this based on your needs)
CREATE POLICY "Allow all operations for authenticated users" ON calls
    FOR ALL USING (auth.role() = 'authenticated');

-- Allow read access for anonymous users (if needed for public data)
CREATE POLICY "Allow read access for anonymous users" ON calls
    FOR SELECT USING (true);
