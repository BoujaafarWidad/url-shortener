# URL Shortener - Service de Raccourcissement d'URL

Une application full-stack de raccourcissement d'URL moderne et performante, développée avec **React + TypeScript** (frontend) et **NestJS + TypeScript** (backend).

---

## 📖 Table des Matières

- [Fonctionnalités](#-fonctionnalités)
- [Démarrage Rapide](#-démarrage-rapide)
- [Installation Détaillée](#-installation-détaillée)
- [Choix Techniques](#-choix-techniques)
- [Hypothèses et Raccourcis](#-hypothèses-et-raccourcis)
- [Architecture](#-architecture)
- [API Reference](#-api-reference)
- [Dépannage](#-dépannage)

---

## ✨ Fonctionnalités

- ✅ **Raccourcissement d'URL** avec codes uniques générés en Base62
- ✅ **Redirection 302** (modifiable, non mise en cache par les navigateurs)
- ✅ **Déduplication automatique** : une URL longue = une URL courte unique
- ✅ **Rate limiting** : 10 requêtes/minute par IP pour prévenir les abus
- ✅ **Compteur de clics** et statistiques d'utilisation
- ✅ **UI/UX soignée** avec design system moderne
- ✅ **Responsive design** : fonctionne sur mobile et desktop
- ✅ **Validation des URLs** (HTTP/HTTPS uniquement)

---

## 🚀 Démarrage Rapide

### Méthode Recommandée : Docker (1 commande)

```bash
# Cloner et démarrer le projet
git clone <repository-url>
cd url-shortener
docker-compose up -d
```

**C'est tout !** L'application est maintenant accessible :

- 🌐 **Frontend** : http://localhost:5173
- 🔌 **Backend API** : http://localhost:3001
- 🗄️ **PostgreSQL** : localhost:5432

### Vérification

```bash
# Voir les conteneurs en cours d'exécution
docker ps

# Voir les logs du backend
docker logs url-shortener-backend

# Voir les logs de la base de données
docker logs url-shortener-db
```

---

## 📦 Installation Détaillée

### Option 1 : Avec Docker (Recommandé)

#### Prérequis

- Docker Desktop installé et fonctionnel
- Docker Compose (inclus avec Docker Desktop)

#### Étapes

```bash
# 1. Cloner le repository
git clone <repository-url>
cd url-shortener

# 2. (Optionnel) Copier les variables d'environnement
cp .env.example .env

# 3. Démarrer tous les services
docker-compose up -d

# 4. Vérifier que tout fonctionne
docker-compose ps
```

#### Arrêter le projet

```bash
# Arrêter tous les services
docker-compose down

# Arrêter et supprimer les volumes (base de données)
docker-compose down -v
```

---

### Option 2 : Sans Docker (Développement Local)

#### Prérequis

- **Node.js 20+** ([Télécharger](https://nodejs.org/))
- **PostgreSQL 15+** ([Télécharger](https://www.postgresql.org/download/))
- **npm** ou **yarn**

#### Étape 1 : Configurer PostgreSQL

```bash
# Créer la base de données
createdb -U postgres urlshortener

# Ou avec psql
psql -U postgres
CREATE DATABASE urlshortener;
\q
```

#### Étape 2 : Configurer les variables d'environnement

```bash
# Copier le fichier d'exemple
cp .env.example .env

# Éditer le fichier .env avec vos paramètres
# Exemple pour Windows (PowerShell)
notepad .env

# Exemple pour macOS/Linux
nano .env
```

**Contenu du fichier `.env`** :

```env
# Backend
NODE_ENV=development
PORT=3001
BASE_URL=http://localhost:3001
FRONTEND_URL=http://localhost:5173

# Base de données PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=votre_mot_de_passe
DB_NAME=urlshortener
```

#### Étape 3 : Installer les dépendances

```bash
# Installer les dépendances racine (optionnel)
npm install

# Installer les dépendances backend
cd backend
npm install

# Installer les dépendances frontend (dans un autre terminal)
cd ../frontend
npm install
```

#### Étape 4 : Démarrer les services

**Terminal 1 - Backend :**

```bash
cd backend
npm run start:dev
```

Le backend devrait afficher :
```
Application is running on: http://localhost:3001
```

**Terminal 2 - Frontend :**

```bash
cd frontend
npm run dev
```

Le frontend devrait afficher :
```
VITE v8.0.9  ready in XXX ms
➜  Local:   http://localhost:5173/
```

#### Alternative : Utiliser concurrently

```bash
# À la racine du projet
npm run dev
```

Cette commande démarre le frontend et le backend simultanément.

---

## 🧠 Choix Techniques

### 1. Architecture Monorepo

**Pourquoi ?**
- Code frontend et backend dans un seul repository
- Partage facile de types et de configurations
- Déploiement coordonné
- Simplifie le développement et la maintenance

### 2. Redirection 302 (au lieu de 301)

**Pourquoi une redirection 302 (Found) plutôt que 301 (Moved Permanently) ?**

| Aspect | 301 (Permanent) | 302 (Temporary) | Notre choix |
|--------|----------------|-----------------|-------------|
| Cache navigateur | Définitif | Temporaire | ✅ 302 |
| Modification future | Impossible | Possible | ✅ 302 |
| Contrôle du service | Limité | Total | ✅ 302 |

**Avantages du 302 :**
- Permet de modifier l'URL de destination ultérieurement
- Les navigateurs ne mettent pas en cache définitivement
- Meilleur contrôle pour le service de raccourcissement

### 3. Déduplication des URLs

**Contrainte de base de données :** `UNIQUE (original_url)`

**Pourquoi ?**
- Évite les doublons inutiles
- Économise de l'espace de stockage
- Assure la cohérence : une même URL longue donne toujours la même URL courte
- Améliore les performances (moins d'écritures en base)

**Fonctionnement :**
1. L'utilisateur soumet une URL longue
2. Le backend vérifie si elle existe déjà (contrainte UNIQUE)
3. Si elle existe → retourne l'URL courte existante
4. Si elle n'existe pas → crée une nouvelle entrée

### 4. Génération des Short Codes en Base62

**Algorithme :** `a-z`, `A-Z`, `0-9` (62 caractères)

**Pourquoi Base62 ?**
- URL-friendly (pas de caractères spéciaux)
- Lisible par les humains
- Compact : 6 caractères = ~56 milliards de combinaisons

**Formule :** $62^6 = 56\,800\,235\,584$ combinaisons possibles

**Stratégie :**
- Génération aléatoire
- Vérification d'unicité en base de données
- Nouvelle génération en cas de collision (très rare)

### 5. Rate Limiting par IP

**Implémentation :** `@nestjs/throttler`

**Configuration :** 10 requêtes/minute par adresse IP

**Pourquoi ?**
- Prévenir les abus et le spam
- Protéger le backend des attaques par déni de service (DoS)
- Assurer une qualité de service pour tous les utilisateurs

**Limites de cette approche :**
- En mémoire (perdu au redémarrage)
- Ne fonctionne pas derrière un load balancer sans Redis
- Suffisant pour un MVP ou un usage personnel

### 6. Stack Technique

#### Frontend

| Technologie | Version | Pourquoi |
|-------------|---------|----------|
| **React** | 18+ | Bibliothèque UI la plus populaire, écosystème riche |
| **TypeScript** | 5+ | Typage statique, détection d'erreurs à la compilation |
| **Vite** | 8+ | Build tool ultra-rapide, HMR instantané |
| **CSS Modules** | - | Scoped CSS, pas de conflits de noms |
| **Axios** | 1+ | Client HTTP moderne et fiable |

#### Backend

| Technologie | Version | Pourquoi |
|-------------|---------|----------|
| **NestJS** | 10+ | Framework structuré, inspiré d'Angular, excellent pour les APIs |
| **TypeScript** | 5+ | Typage statique, meilleure maintenabilité |
| **TypeORM** | 0.3+ | ORM puissant, supporte PostgreSQL nativement |
| **PostgreSQL** | 15+ | Base de données relationnelle robuste et fiable |
| **class-validator** | 0.14+ | Validation de DTOs décorateurs |
| **@nestjs/throttler** | 5+ | Rate limiting facile à implémenter |

#### Infrastructure

| Technologie | Version | Pourquoi |
|-------------|---------|----------|
| **Docker** | 20+ | Containerisation, reproductibilité |
| **Docker Compose** | 3.8+ | Orchestration multi-conteneurs |
| **PostgreSQL** | 15-alpine | Image légère et optimisée |

---

## 🤔 Hypothèses et Raccourcis

### Hypothèses Retenues

1. **URLs supportées : HTTP et HTTPS uniquement**
   - Les autres protocoles (ftp, mailto, etc.) ne sont pas acceptés
   - Simplifie la validation et la sécurité

2. **Pas de gestion d'utilisateurs (anonyme)**
   - N'importe qui peut raccourcir des URLs
   - Pas d'authentification, pas de comptes
   - Idéal pour un MVP

3. **Pas d'expiration des URLs**
   - Les URLs raccourcies sont valides indéfiniment
   - Pas de nettoyage automatique de la base de données

4. **Une seule URL courte par URL longue**
   - Grâce à la contrainte UNIQUE sur `original_url`
   - Impossible de générer plusieurs short codes pour la même URL

5. **Short codes générés aléatoirement**
   - Pas de personnalisation par l'utilisateur (custom slugs)
   - Plus simple à implémenter, évite les conflits

### Raccourcis Acceptables (MVP)

1. **SQLite possible pour le développement local**
   - PostgreSQL recommandé pour la production
   - Migration facile grâce à TypeORM

2. **Pas de système d'authentification**
   - À ajouter dans une version future si nécessaire

3. **Pas de validation avancée des URLs malveillantes**
   - Vérification basique du format (http/https)
   - Pas de blacklist de domaines, pas de scan de malware

4. **Rate limiting simple en mémoire**
   - Utilise `@nestjs/throttler` avec stockage en mémoire
   - Ne fonctionne pas derrière un load balancer
   - Pour une version production, utiliser Redis

5. **Pas de cache Redis**
   - Les URLs sont lues directement en base de données
   - Suffisant pour un trafic modéré
   - À ajouter pour les URLs populaires (optimisation future)

6. **Pas de tests automatisés**
   - Tests manuels des flux principaux
   - À implémenter pour une version production

---

## 🏗️ Architecture

### Structure du Projet

```
url-shortener/
├── frontend/                   # Application React
│   ├── src/
│   │   ├── components/        # Composants réutilisables
│   │   │   ├── UrlShortenerForm/
│   │   │   ├── ShortUrlResult/
│   │   │   └── ErrorMessage/
│   │   ├── services/          # Appels API
│   │   │   └── api.ts
│   │   ├── styles/            # CSS Modules
│   │   └── App.tsx
│   ├── package.json
│   └── vite.config.ts
│
├── backend/                    # API NestJS
│   ├── src/
│   │   ├── modules/
│   │   │   └── url/           # Module URL
│   │   │       ├── url.controller.ts
│   │   │       ├── url.service.ts
│   │   │       ├── url.repository.ts
│   │   │       ├── dto/
│   │   │       │   ├── create-url.dto.ts
│   │   │       │   └── url-response.dto.ts
│   │   │       └── entities/
│   │   │           └── url.entity.ts
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── package.json
│   └── tsconfig.json
│
├── docker-compose.yml          # Configuration Docker
├── .env.example                # Variables d'environnement
└── README.md                   # Ce fichier
```

### Schéma de Base de Données

```sql
Table: urls
┌───────────────┬──────────────────┬──────┬─────────────────────────┐
│    Column     │      Type        │ Null │         Notes           │
├───────────────┼──────────────────┼──────┼─────────────────────────┤
│ id            │ SERIAL           │ NO   │ Primary Key             │
│ original_url  │ VARCHAR(2048)    │ NO   │ UNIQUE (déduplication)  │
│ short_code    │ VARCHAR(10)      │ NO   │ UNIQUE (indexé)         │
│ created_at    │ TIMESTAMP        │ NO   │ Date de création        │
│ click_count   │ INTEGER          │ NO   │ Compteur de clics (0)   │
│ last_accessed │ TIMESTAMP        │ YES  │ Dernier accès (NULL)    │
└───────────────┴──────────────────┴──────┴─────────────────────────┘

Indexes:
- PRIMARY KEY (id)
- UNIQUE (original_url)    ← Déduplication
- UNIQUE (short_code)      ← unicité des codes
- INDEX (short_code)       ← performance des recherches
```

### Flux de Données

```
┌─────────────┐    POST /api/urls    ┌─────────────┐    SQL    ┌─────────────┐
│   Frontend  │ ───────────────────► │   Backend   │ ────────► │  PostgreSQL │
│   (React)   │                      │   (NestJS)  │           │             │
└─────────────┘                      └─────────────┘           └─────────────┘
       │                                    │
       │    { shortUrl, originalUrl }       │
       │◄───────────────────────────────────┘
       ▼
  Affichage du résultat

┌─────────────┐    GET /ABC123       ┌─────────────┐
│    User     │ ───────────────────► │   Backend   │ ──► Redirect 302
│   Browser   │                      │   (NestJS)  │     vers URL originale
└─────────────┘                      └─────────────┘
```

---

## 🔌 API Reference

### Endpoints

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| `POST` | `/api/urls` | Créer une URL courte | ❌ |
| `GET` | `/:shortCode` | Redirection 302 | ❌ |

### Créer une URL courte

**Requête :**

```bash
curl -X POST http://localhost:3001/api/urls \
  -H "Content-Type: application/json" \
  -d '{"originalUrl": "https://example.com/very/long/url"}'
```

**Réponse (201 Created) :**

```json
{
  "shortUrl": "http://localhost:3001/ABC123",
  "originalUrl": "https://example.com/very/long/url",
  "shortCode": "ABC123",
  "createdAt": "2024-01-15T10:30:00.000Z",
  "clickCount": 0
}
```

**Codes d'erreur :**

| Code | Signification |
|------|---------------|
| `400` | URL invalide ou manquante |
| `429` | Rate limit dépassé (trop de requêtes) |
| `500` | Erreur serveur |

### Redirection

**Requête :**

```bash
curl -I http://localhost:3001/ABC123
```

**Réponse (302 Found) :**

```
HTTP/1.1 302 Found
Location: https://example.com/very/long/url
```

---

## 🐛 Dépannage

### Le backend ne démarre pas

**Erreur de connexion à PostgreSQL :**

```bash
# Vérifier que le conteneur PostgreSQL est en cours d'exécution
docker ps | grep postgres

# Voir les logs
docker logs url-shortener-db

# Redémarrer le backend
docker-compose restart backend
```

**Erreur de compilation TypeScript :**

```bash
# Reconstruire le conteneur backend
docker-compose up -d --build backend
```

### Le frontend ne se connecte pas au backend

**Erreur CORS :**

```bash
# Vérifier que FRONTEND_URL est correct dans .env
# Vérifier que le backend tourne sur le port 3001
curl http://localhost:3001
```

**Erreur ERR_EMPTY_RESPONSE :**

```bash
# Redémarrer tous les services
docker-compose down
docker-compose up -d

# Attendre que le backend soit prêt (logs)
docker logs -f url-shortener-backend
```

### La base de données est vide après redémarrage

**Problème :** Les volumes Docker ont été supprimés.

**Solution :**

```bash
# Ne pas utiliser docker-compose down -v
# Les volumes sont persistants par défaut
docker-compose down
docker-compose up -d
```

### Accéder à la base de données

```bash
# Se connecter à PostgreSQL dans le conteneur
docker exec -it url-shortener-db psql -U postgres -d urlshortener

# Voir les URLs raccourcies
SELECT * FROM urls;

# Quitter
\q
```

---

## 🧪 Tests

```bash
# Tests backend (unitaires)
cd backend
npm run test

# Tests end-to-end (e2e)
cd backend
npm run test:e2e

# Tests frontend (à implémenter)
cd frontend
npm run test
```

---

## 🔮 Améliorations Futures

- [ ] **Authentification** - Comptes utilisateurs pour gérer ses URLs
- [ ] **Historique** - Stocker les URLs dans localStorage
- [ ] **QR Codes** - Générer des QR codes pour les URLs
- [ ] **Custom Slugs** - Permettre de choisir son short code
- [ ] **Analytics** - Statistiques détaillées (géographie, device)
- [ ] **Expiration** - URLs temporaires avec date de fin
- [ ] **Cache Redis** - Pour les URLs populaires
- [ ] **Rate Limiting avancé** - Avec Redis pour le distributed rate limiting

---

## 📄 Licence

MIT - Voir le fichier [LICENSE](LICENSE) pour plus de détails.

---

## 👨‍💻 Auteur

Développé pour un entretien technique.

**Stack :** React + TypeScript | NestJS + TypeScript | PostgreSQL | Docker

**Date :** Avril 2026
