CREATE TABLE IF NOT EXISTS type_conge (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  libelle VARCHAR(100) NOT NULL UNIQUE,
  jours_par_an INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS demande_conge (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employe_id UUID NOT NULL REFERENCES employe(id) ON DELETE CASCADE,
  type_conge_id UUID NOT NULL REFERENCES type_conge(id),
  date_debut DATE NOT NULL,
  date_fin DATE NOT NULL,
  statut VARCHAR(20) NOT NULL DEFAULT 'en_attente' CHECK (statut IN ('en_attente', 'valide', 'refuse')),
  valide_par UUID REFERENCES employe(id),
  commentaire VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  CHECK (date_fin >= date_debut)
);

CREATE INDEX IF NOT EXISTS idx_demande_employe ON demande_conge(employe_id);
CREATE INDEX IF NOT EXISTS idx_demande_statut ON demande_conge(statut);

-- Types de congés de base
INSERT INTO type_conge (libelle, jours_par_an) VALUES
  ('Congé payé', 25),
  ('Congé maladie', 10),
  ('Congé sans solde', 0)
ON CONFLICT (libelle) DO NOTHING;
