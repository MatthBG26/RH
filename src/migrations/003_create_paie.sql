CREATE TABLE IF NOT EXISTS bulletin_paie (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employe_id UUID NOT NULL REFERENCES employe(id) ON DELETE CASCADE,
  mois DATE NOT NULL,
  salaire_brut NUMERIC(10, 2) NOT NULL,
  primes NUMERIC(10, 2) NOT NULL DEFAULT 0,
  cotisations NUMERIC(10, 2) NOT NULL,
  salaire_net NUMERIC(10, 2) NOT NULL,
  statut VARCHAR(20) NOT NULL DEFAULT 'brouillon' CHECK (statut IN ('brouillon', 'valide')),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE (employe_id, mois)
);

CREATE INDEX IF NOT EXISTS idx_bulletin_employe ON bulletin_paie(employe_id);
CREATE INDEX IF NOT EXISTS idx_bulletin_mois ON bulletin_paie(mois);
