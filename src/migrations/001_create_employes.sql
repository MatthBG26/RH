CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS departement (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nom VARCHAR(100) NOT NULL,
  code VARCHAR(20) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS employe (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  departement_id UUID REFERENCES departement(id) ON DELETE SET NULL,
  manager_id UUID REFERENCES employe(id) ON DELETE SET NULL,
  nom VARCHAR(100) NOT NULL,
  prenom VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  mot_de_passe_hash VARCHAR(255) NOT NULL,
  date_embauche DATE NOT NULL,
  salaire_base NUMERIC(10, 2) NOT NULL CHECK (salaire_base >= 0),
  role VARCHAR(20) NOT NULL DEFAULT 'employe' CHECK (role IN ('employe', 'manager', 'rh')),
  actif BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS historique_poste (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employe_id UUID NOT NULL REFERENCES employe(id) ON DELETE CASCADE,
  intitule_poste VARCHAR(150) NOT NULL,
  date_debut DATE NOT NULL,
  date_fin DATE,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_employe_departement ON employe(departement_id);
CREATE INDEX IF NOT EXISTS idx_employe_manager ON employe(manager_id);
CREATE INDEX IF NOT EXISTS idx_historique_employe ON historique_poste(employe_id);
