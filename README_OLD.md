# URL Shortener

Une application full-stack de raccourcissement d'URL avec React + TypeScript (frontend) et NestJS + TypeScript (backend).

## 🚀 Fonctionnalités

- ✅ Raccourcissement d'URL avec codes uniques (Base62)
- ✅ Redirection 302 (modifiable)
- ✅ Déduplication : une seule URL courte par URL longue
- ✅ Rate limiting (10 requêtes/minute par IP)
- ✅ Compteur de clics
- ✅ UI/UX soignée avec design system
- ✅ Responsive design

## 🛠️ Stack Technique

### Frontend

- React 18 + TypeScript
- Vite (build tool)
- CSS Modules
- Axios (HTTP client)

### Backend

- NestJS + TypeScript
- TypeORM (ORM)
- PostgreSQL (base de données)
- @nestjs/throttler (rate limiting)
- class-validator (validation)

### Infrastructure

- Docker + Docker Compose
- PostgreSQL 15

## 📁 Structure du Projet

```
url-shortener/
├── frontend/          # Application React
├── backend/           # API NestJS
├── docker-compose.yml # Configuration Docker
├── package.json       # Scripts racine
└── .env.example       # Variables d'environnement exemple
```

## 🚀 Démarrage Rapide

### Option 1 : Avec Docker (Recommandé)

```bash
# Cloner le projet
cd url-shortener

# Copier les variables d'environnement
cp .env.example .env

# Démarrer tous les services
docker-compose up -d

# Le frontend est accessible sur http://localhost:5173
# Le backend est accessible sur http://localhost:3001
```

### Option 2 : Sans Docker (Développement Local)

#### Prérequis

- Node.js 20+
- PostgreSQL 15+

#### 1. Configurer la base de données

```bash
# Créer la base de données PostgreSQL
createdb urlshortener
```

#### 2. Configurer les variables d'environnement

```bash
cp .env.example .env
# Modifier .env avec vos paramètres PostgreSQL
```

#### 3. Installer les dépendances

```bash
# Installer les dépendances racine
npm install

# Installer les dépendances backend
cd backend && npm install && cd ..

# Installer les dépendances frontend
cd frontend && npm install && cd ..
```

#### 4. Démarrer les services

```bash
# Terminal 1 - Backend
cd backend
npm run start:dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

Ou utiliser concurrently :

```bash
npm run dev
```

## 🔧 Variables d'Environnement

| Variable       | Description                       | Défaut                |
| -------------- | --------------------------------- | --------------------- |
| `DB_HOST`      | Hôte PostgreSQL                   | localhost             |
| `DB_PORT`      | Port PostgreSQL                   | 5432                  |
| `DB_USERNAME`  | Utilisateur PostgreSQL            | postgres              |
| `DB_PASSWORD`  | Mot de passe PostgreSQL           | postgres              |
| `DB_NAME`      | Nom de la base de données         | urlshortener          |
| `PORT`         | Port du backend                   | 3001                  |
| `BASE_URL`     | URL de base pour les liens courts | http://localhost:3001 |
| `FRONTEND_URL` | URL du frontend (CORS)            | http://localhost:5173 |

## 📚 API Endpoints

| Méthode | Endpoint      | Description                          |
| ------- | ------------- | ------------------------------------ |
| `POST`  | `/api/urls`   | Créer une URL courte                 |
| `GET`   | `/:shortCode` | Redirection 302 vers l'URL originale |

### Exemple de requête

```bash
# Créer une URL courte
curl -X POST http://localhost:3001/api/urls \
  -H "Content-Type: application/json" \
  -d '{"originalUrl": "https://example.com/very/long/url"}'

# Réponse
{
  "shortUrl": "http://localhost:3001/ABC123",
  "originalUrl": "https://example.com/very/long/url",
  "shortCode": "ABC123",
  "createdAt": "2024-01-15T10:30:00.000Z",
  "clickCount": 0
}
```

## 🎨 Design System

### Palette de Couleurs

| Rôle     | Couleur         | Hex       |
| -------- | --------------- | --------- |
| Primaire | Bleu            | `#3B82F6` |
| Succès   | Vert            | `#10B981` |
| Erreur   | Rouge           | `#EF4444` |
| Texte    | Gris foncé      | `#1F2937` |
| Fond     | Gris très clair | `#F9FAFB` |

### Typographie

- **Police**: Inter (Google Fonts)
- **Fallback**: system-ui, sans-serif

## 🧪 Tests

```bash
# Tests backend
cd backend
npm run test

# Tests e2e
cd backend
npm run test:e2e
```

## 📝 Choix Techniques

### Pourquoi 302 au lieu de 301 ?

Nous utilisons une redirection **302 (Found)** au lieu de **301 (Moved Permanently)** car :

- Elle permet de modifier la destination ultérieurement
- Les navigateurs ne mettent pas en cache définitivement
- Meilleur contrôle pour le service

### Déduplication des URLs

Une contrainte UNIQUE sur `original_url` garantit qu'une même URL longue ne génère qu'une seule URL courte. Cela économise de l'espace et assure la cohérence.

### Rate Limiting

Limité à 10 requêtes par minute par IP pour prévenir les abus, implémenté avec `@nestjs/throttler`.

### Génération des Short Codes

- Algorithme: Base62 (a-z, A-Z, 0-9)
- Longueur: 6 caractères (~56 milliards de combinaisons)
- Génération aléatoire avec vérification d'unicité

## 🔮 Améliorations Futures

- [ ] Authentification utilisateur
- [ ] Historique des URLs (localStorage)
- [ ] QR Code génération
- [ ] URLs personnalisées (custom slugs)
- [ ] Analytics avancés (géographie, device)
- [ ] Expiration des URLs
- [ ] Cache Redis pour les URLs populaires

## 📄 Licence

MIT

## 👨‍💻 Auteur

Développé pour un entretien technique.
