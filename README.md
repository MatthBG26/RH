# SIRH — Backend (Module Employés)

Backend du Systeme d'Information RH, developpe avec Node.js, Express et PostgreSQL.

## Installation

npm install
cp .env.example .env
Modifier .env avec tes identifiants PostgreSQL

## Base de donnees

Cree la base et lance la migration :

createdb sirh
psql -d sirh -f src/migrations/001_create_employes.sql

## Lancement

npm run dev    (avec nodemon, rechargement auto)
npm start       (sans nodemon)

L'API demarre sur http://localhost:4000

## Endpoints disponibles (Module Employes)

GET     /api/employes        Liste tous les employes actifs
GET     /api/employes/:id     Detail d'un employe
POST    /api/employes        Creer un employe
PUT     /api/employes/:id     Modifier un employe
DELETE  /api/employes/:id     Desactiver un employe (soft delete)
GET     /api/health           Verifier que l'API tourne

## Architecture

Le projet suit une architecture en couches (Model - Controller - Route) :

src/config       Connexion a la base de donnees
src/models       Requetes SQL (couche acces donnees)
src/controllers  Logique metier, validation
src/routes       Definition des endpoints REST
src/migrations   Scripts SQL de creation des tables
src/server.js    Point d'entree de l'application

## Prochaines etapes

Module Conges (demande, validation, calcul du solde)
Module Paie (calcul automatique, generation PDF)
Authentification JWT et gestion des roles
Frontend React (consommation de cette API)
