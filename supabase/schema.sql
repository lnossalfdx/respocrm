-- ============================================================
-- Responsyva CRM — Supabase Schema
-- Run this in Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── Profiles (extends auth.users) ──────────────────────────
CREATE TABLE IF NOT EXISTS profiles (
  id          UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  name        TEXT NOT NULL DEFAULT '',
  email       TEXT NOT NULL DEFAULT '',
  role        TEXT NOT NULL DEFAULT 'vendedor' CHECK (role IN ('admin', 'vendedor', 'operacao')),
  cargo       TEXT DEFAULT '',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ── Leads ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS leads (
  id                    UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name                  TEXT NOT NULL,
  company               TEXT DEFAULT '',
  email                 TEXT DEFAULT '',
  phone                 TEXT DEFAULT '',
  stage                 TEXT NOT NULL DEFAULT 'prospeccao',
  responsible           TEXT DEFAULT '',
  responsible_id        UUID REFERENCES profiles(id) ON DELETE SET NULL,
  temperature           TEXT DEFAULT 'cold' CHECK (temperature IN ('hot', 'warm', 'cold')),
  value                 NUMERIC DEFAULT 0,
  value_setup           NUMERIC DEFAULT 0,
  value_monthly         NUMERIC DEFAULT 0,
  last_contact          DATE DEFAULT CURRENT_DATE,
  tags                  TEXT[] DEFAULT '{}',
  notes                 TEXT DEFAULT '',
  imported              BOOLEAN DEFAULT FALSE,
  accepted_from_import  BOOLEAN DEFAULT FALSE,
  created_at            TIMESTAMPTZ DEFAULT NOW(),
  updated_at            TIMESTAMPTZ DEFAULT NOW()
);

-- ── Interactions ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS interactions (
  id          UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  lead_id     UUID REFERENCES leads(id) ON DELETE CASCADE NOT NULL,
  type        TEXT NOT NULL CHECK (type IN ('call', 'email', 'meeting', 'whatsapp', 'note')),
  description TEXT NOT NULL,
  date        DATE DEFAULT CURRENT_DATE,
  user_id     UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ── Projects ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS projects (
  id              UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  client_name     TEXT NOT NULL,
  lead_id         UUID REFERENCES leads(id) ON DELETE SET NULL,
  start_date      DATE DEFAULT CURRENT_DATE,
  status          TEXT DEFAULT 'em-andamento' CHECK (status IN ('em-andamento', 'concluido', 'pausado')),
  responsible_id  UUID REFERENCES profiles(id) ON DELETE SET NULL,
  responsible     TEXT DEFAULT '',
  progress        INTEGER DEFAULT 0,
  briefing        JSONB DEFAULT '{}',
  contract_url    TEXT DEFAULT '',
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ── Project Accesses ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS accesses (
  id          UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  project_id  UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  label       TEXT NOT NULL DEFAULT '',
  url         TEXT DEFAULT '',
  username    TEXT DEFAULT '',
  password    TEXT DEFAULT '',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ── Project Materials ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS materials (
  id           UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  project_id   UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  name         TEXT NOT NULL,
  type         TEXT DEFAULT '',
  size         TEXT DEFAULT '',
  uploaded_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ── Project Checklist Items ────────────────────────────────
CREATE TABLE IF NOT EXISTS checklist_items (
  id          UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  project_id  UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
  label       TEXT NOT NULL,
  done        BOOLEAN DEFAULT FALSE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ── Financial ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS financial (
  id           UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  client_name  TEXT NOT NULL,
  lead_id      UUID REFERENCES leads(id) ON DELETE SET NULL,
  value        NUMERIC NOT NULL DEFAULT 0,
  type         TEXT CHECK (type IN ('unico', 'recorrente')),
  due_date     DATE,
  status       TEXT DEFAULT 'pendente' CHECK (status IN ('pago', 'pendente', 'atrasado')),
  month        TEXT DEFAULT '',
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ── Appointments ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS appointments (
  id              UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title           TEXT NOT NULL,
  type            TEXT CHECK (type IN ('reuniao', 'followup', 'demo', 'ligacao', 'outro')),
  lead_id         UUID REFERENCES leads(id) ON DELETE SET NULL,
  lead_name       TEXT DEFAULT '',
  responsible_id  UUID REFERENCES profiles(id) ON DELETE SET NULL,
  responsible     TEXT DEFAULT '',
  date            DATE NOT NULL,
  time            TEXT DEFAULT '',
  duration        INTEGER DEFAULT 60,
  notes           TEXT DEFAULT '',
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ── Activities ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS activities (
  id          UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  type        TEXT NOT NULL,
  description TEXT NOT NULL,
  date        TIMESTAMPTZ DEFAULT NOW(),
  user_id     UUID REFERENCES profiles(id) ON DELETE SET NULL,
  user_name   TEXT DEFAULT ''
);

-- ── Indexes ────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS leads_stage_idx ON leads(stage);
CREATE INDEX IF NOT EXISTS leads_responsible_id_idx ON leads(responsible_id);
CREATE INDEX IF NOT EXISTS leads_imported_idx ON leads(imported);
CREATE INDEX IF NOT EXISTS interactions_lead_id_idx ON interactions(lead_id);
CREATE INDEX IF NOT EXISTS projects_responsible_id_idx ON projects(responsible_id);
CREATE INDEX IF NOT EXISTS financial_status_idx ON financial(status);
CREATE INDEX IF NOT EXISTS appointments_date_idx ON appointments(date);
CREATE INDEX IF NOT EXISTS activities_date_idx ON activities(date DESC);

-- ── Updated_at trigger ─────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER leads_updated_at BEFORE UPDATE ON leads FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER projects_updated_at BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ── Row Level Security ─────────────────────────────────────
ALTER TABLE profiles       ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads          ENABLE ROW LEVEL SECURITY;
ALTER TABLE interactions   ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects       ENABLE ROW LEVEL SECURITY;
ALTER TABLE accesses       ENABLE ROW LEVEL SECURITY;
ALTER TABLE materials      ENABLE ROW LEVEL SECURITY;
ALTER TABLE checklist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial      ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments   ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities     ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "profiles_select" ON profiles FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "profiles_insert" ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update" ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id);

-- All authenticated users can CRUD (team CRM — no row-level restriction)
DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['leads','interactions','projects','accesses','materials','checklist_items','financial','appointments','activities']
  LOOP
    EXECUTE format('CREATE POLICY "%s_select" ON %s FOR SELECT TO authenticated USING (TRUE)', t, t);
    EXECUTE format('CREATE POLICY "%s_insert" ON %s FOR INSERT TO authenticated WITH CHECK (TRUE)', t, t);
    EXECUTE format('CREATE POLICY "%s_update" ON %s FOR UPDATE TO authenticated USING (TRUE)', t, t);
    EXECUTE format('CREATE POLICY "%s_delete" ON %s FOR DELETE TO authenticated USING (TRUE)', t, t);
  END LOOP;
END $$;

-- ── Auto-create profile on signup ──────────────────────────
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, name, email, role, cargo)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'vendedor'),
    COALESCE(NEW.raw_user_meta_data->>'cargo', '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ── Enable Real-time ───────────────────────────────────────
ALTER PUBLICATION supabase_realtime ADD TABLE leads;
ALTER PUBLICATION supabase_realtime ADD TABLE interactions;
ALTER PUBLICATION supabase_realtime ADD TABLE projects;
ALTER PUBLICATION supabase_realtime ADD TABLE accesses;
ALTER PUBLICATION supabase_realtime ADD TABLE checklist_items;
ALTER PUBLICATION supabase_realtime ADD TABLE financial;
ALTER PUBLICATION supabase_realtime ADD TABLE appointments;
ALTER PUBLICATION supabase_realtime ADD TABLE activities;
