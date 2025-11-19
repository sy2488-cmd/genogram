-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255),
  profession VARCHAR(255),
  timezone VARCHAR(100),
  default_generations INTEGER DEFAULT 3 CHECK (default_generations IN (3, 4)),
  default_export_format VARCHAR(10) DEFAULT 'png' CHECK (default_export_format IN ('png', 'pdf', 'svg')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Password reset tokens
CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token VARCHAR(255) UNIQUE NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  used BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Folders for organizing genograms
CREATE TABLE IF NOT EXISTS folders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Genograms
CREATE TABLE IF NOT EXISTS genograms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  folder_id UUID REFERENCES folders(id) ON DELETE SET NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  generations INTEGER NOT NULL CHECK (generations IN (3, 4)),
  questionnaire_data JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Family members (people in the genogram)
CREATE TABLE IF NOT EXISTS family_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  genogram_id UUID NOT NULL REFERENCES genograms(id) ON DELETE CASCADE,
  full_name VARCHAR(255),
  nickname VARCHAR(255),
  gender VARCHAR(50) NOT NULL CHECK (gender IN ('male', 'female', 'non-binary', 'unknown')),
  role VARCHAR(100) NOT NULL CHECK (role IN ('self', 'sibling', 'parent', 'grandparent', 'child', 'partner', 'ex-partner', 'step-parent', 'guardian', 'other')),
  is_alive BOOLEAN DEFAULT TRUE,
  birth_year INTEGER,
  death_year INTEGER,
  generation_level INTEGER NOT NULL,
  is_core_family BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT valid_death_year CHECK (death_year IS NULL OR birth_year IS NULL OR death_year >= birth_year)
);

-- Relationships between family members
CREATE TABLE IF NOT EXISTS relationships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  genogram_id UUID NOT NULL REFERENCES genograms(id) ON DELETE CASCADE,
  person1_id UUID NOT NULL REFERENCES family_members(id) ON DELETE CASCADE,
  person2_id UUID NOT NULL REFERENCES family_members(id) ON DELETE CASCADE,
  relationship_type VARCHAR(50) NOT NULL CHECK (relationship_type IN (
    'married', 'divorced', 'separated', 'cohabiting', 'dating', 'widowed',
    'biological-parent', 'adoptive-parent', 'foster-parent', 'step-parent',
    'full-sibling', 'half-sibling', 'step-sibling',
    'biological-child', 'adoptive-child', 'foster-child', 'step-child'
  )),
  emotional_quality VARCHAR(50) CHECK (emotional_quality IN ('very-close', 'close', 'neutral', 'strained', 'cut-off', NULL)),
  start_year INTEGER,
  end_year INTEGER,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT different_people CHECK (person1_id != person2_id),
  CONSTRAINT valid_end_year CHECK (end_year IS NULL OR start_year IS NULL OR end_year >= start_year)
);

-- Feedback submissions
CREATE TABLE IF NOT EXISTS feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  genogram_id UUID REFERENCES genograms(id) ON DELETE SET NULL,
  feedback_type VARCHAR(50) NOT NULL CHECK (feedback_type IN ('bug', 'feature', 'general')),
  message TEXT NOT NULL,
  page_url VARCHAR(500),
  user_agent TEXT,
  status VARCHAR(50) DEFAULT 'new' CHECK (status IN ('new', 'in-review', 'resolved', 'dismissed')),
  admin_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_genograms_user_id ON genograms(user_id);
CREATE INDEX IF NOT EXISTS idx_genograms_folder_id ON genograms(folder_id);
CREATE INDEX IF NOT EXISTS idx_family_members_genogram_id ON family_members(genogram_id);
CREATE INDEX IF NOT EXISTS idx_relationships_genogram_id ON relationships(genogram_id);
CREATE INDEX IF NOT EXISTS idx_relationships_person1_id ON relationships(person1_id);
CREATE INDEX IF NOT EXISTS idx_relationships_person2_id ON relationships(person2_id);
CREATE INDEX IF NOT EXISTS idx_folders_user_id ON folders(user_id);
CREATE INDEX IF NOT EXISTS idx_feedback_user_id ON feedback(user_id);
CREATE INDEX IF NOT EXISTS idx_feedback_status ON feedback(status);
CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_user_id ON password_reset_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_token ON password_reset_tokens(token);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at (DROP IF EXISTS to avoid conflicts, then CREATE)
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_folders_updated_at ON folders;
CREATE TRIGGER update_folders_updated_at BEFORE UPDATE ON folders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_genograms_updated_at ON genograms;
CREATE TRIGGER update_genograms_updated_at BEFORE UPDATE ON genograms
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_family_members_updated_at ON family_members;
CREATE TRIGGER update_family_members_updated_at BEFORE UPDATE ON family_members
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_relationships_updated_at ON relationships;
CREATE TRIGGER update_relationships_updated_at BEFORE UPDATE ON relationships
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_feedback_updated_at ON feedback;
CREATE TRIGGER update_feedback_updated_at BEFORE UPDATE ON feedback
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
