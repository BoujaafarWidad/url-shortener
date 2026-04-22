# 📋 Plan de Développement - Service de Raccourcissement d'URL

## 🎯 Vue d'ensemble

| Composant            | Technologie                           |
| -------------------- | ------------------------------------- |
| **Frontend**         | React + TypeScript + Vite             |
| **Backend**          | NestJS + TypeScript                   |
| **Base de données**  | PostgreSQL (ou SQLite pour dev local) |
| **ORM**              | TypeORM                               |
| **Containerisation** | Docker + Docker Compose               |

---

## 🏗️ Architecture Technique

### Structure du Projet (Monorepo)

```
url-shortener/
├── README.md
├── docker-compose.yml
├── package.json
├── .env.example
│
├── frontend/                   # React + TypeScript
│   ├── src/
│   │   ├── components/
│   │   │   ├── UrlShortenerForm/
│   │   │   ├── ShortUrlResult/
│   │   │   └── ErrorMessage/
│   │   ├── services/api.ts
│   │   └── types/
│   └── package.json
│
└── backend/                    # NestJS + TypeScript
    ├── src/
    │   ├── modules/url/
    │   │   ├── url.controller.ts
    │   │   ├── url.service.ts
    │   │   ├── url.repository.ts
    │   │   ├── dto/
    │   │   └── entities/url.entity.ts
    │   └── main.ts
    └── package.json
```

### Schéma de Base de Données

```sql
Table: urls
┌─────────────────┬─────────────────┬─────────┬─────────┐
│     Column      │      Type       │  Null   │  Notes  │
├─────────────────┼─────────────────┼─────────┼─────────┤
│ id              │ SERIAL          │  NO     │  PK     │
│ original_url    │ VARCHAR(2048)   │  NO     │  UNIQUE │
│ short_code      │ VARCHAR(10)     │  NO     │  UNIQUE │
│ created_at      │ TIMESTAMP       │  NO     │         │
│ click_count     │ INTEGER         │  NO     │  0      │
│ last_accessed   │ TIMESTAMP       │  YES    │  NULL   │
└─────────────────┴─────────────────┴─────────┴─────────┘

Indexes:
- PRIMARY KEY (id)
- UNIQUE (original_url)     # Empêche les doublons
- UNIQUE (short_code)
- INDEX (short_code)
```

### API Endpoints

| Méthode | Endpoint                     | Description                                   |
| ------- | ---------------------------- | --------------------------------------------- |
| `POST`  | `/api/urls`                  | Créer une URL courte (ou retourner existante) |
| `GET`   | `/:shortCode`                | Redirection **302** vers l'URL originale      |
| `GET`   | `/api/urls/:shortCode/stats` | Statistiques (bonus)                          |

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

## 🛠️ Choix Techniques

### Génération du Short Code

- **Méthode**: Base62 (a-z, A-Z, 0-9)
- **Longueur**: 6-8 caractères (~56 milliards de combinaisons)
- **Stratégie**: Génération aléatoire avec vérification d'unicité

### Redirection 302 vs 301

- **Choix**: **302 (Found)** au lieu de 301
- **Justification**:
  - Permet de modifier la destination ultérieurement
  - Les navigateurs ne mettent pas en cache définitivement
  - Meilleur contrôle pour le service

### Déduplication des URLs

- **Contrainte UNIQUE** sur `original_url` en base de données
- Si une URL longue existe déjà → retourner l'URL courte existante
- Économie d'espace et cohérence

### Sécurité

- Validation des URLs (format, protocole http/https)
- **CORS configuré** pour le frontend
- Rate limiting par IP
- Protection injection SQL via ORM

---

## ✅ Liste des Tâches

### Phase 1: Setup Initial

- [ ] **1.1** Créer la structure du monorepo
- [ ] **1.2** Initialiser le backend NestJS avec TypeScript
- [ ] **1.3** Initialiser le frontend React avec Vite + TypeScript
- [ ] **1.4** Configurer Docker Compose (PostgreSQL + services)
- [ ] **1.5** Configurer les variables d'environnement

### Phase 2: Backend - Core

- [ ] **2.1** Configurer TypeORM avec PostgreSQL
- [ ] **2.2** Créer l'entité URL avec contrainte UNIQUE sur `original_url`
- [ ] **2.3** Créer le **url.repository.ts** pour l'abstraction DB
- [ ] **2.4** Implémenter le service de génération de short codes
- [ ] **2.5** Créer le DTO pour la création d'URL
- [ ] **2.6** Implémenter le endpoint `POST /api/urls` (avec vérification d'existence)
- [ ] **2.7** Implémenter la redirection `GET /:shortCode` avec **302**
- [ ] **2.8** Ajouter la validation des URLs
- [ ] **2.9** **Configurer CORS** pour le frontend
- [ ] **2.10** **Implémenter le Rate Limiting** (par IP)
- [ ] **2.11** Gestion des erreurs (404, 400, 429, 500)

### Phase 3: Frontend - Core

- [ ] **3.1** Configurer le client API
- [ ] **3.2** Créer le composant `UrlShortenerForm`
- [ ] **3.3** Implémenter la validation du formulaire
- [ ] **3.4** Créer le composant `ShortUrlResult`
- [ ] **3.5** Implémenter la fonctionnalité "Copier"
- [ ] **3.6** Gestion des états de chargement
- [ ] **3.7** Gestion et affichage des erreurs (incl. rate limit)
- [ ] **3.8** Styling avec CSS Modules

### Phase 4: UI/UX - Design System

#### 🎨 Palette de Couleurs

| Rôle               | Couleur               | Hex       | Usage                     |
| ------------------ | --------------------- | --------- | ------------------------- |
| **Primaire**       | Bleu moderne          | `#3B82F6` | Boutons principaux, liens |
| **Primaire Hover** | Bleu foncé            | `#2563EB` | États hover               |
| **Secondaire**     | Gris neutre           | `#6B7280` | Textes secondaires        |
| **Succès**         | Vert                  | `#10B981` | Confirmations, succès     |
| **Erreur**         | Rouge                 | `#EF4444` | Erreurs, validations      |
| **Fond**           | Blanc/Gris très clair | `#F9FAFB` | Background page           |
| **Surface**        | Blanc pur             | `#FFFFFF` | Cartes, formulaires       |
| **Texte**          | Gris foncé            | `#1F2937` | Texte principal           |
| **Bordure**        | Gris clair            | `#E5E7EB` | Bordures, séparateurs     |

#### 🔤 Typographie

| Élément         | Police | Taille          | Poids           | Hauteur de ligne |
| --------------- | ------ | --------------- | --------------- | ---------------- |
| **Titre H1**    | Inter  | 2.5rem (40px)   | 700 (Bold)      | 1.2              |
| **Titre H2**    | Inter  | 1.5rem (24px)   | 600 (Semi-bold) | 1.3              |
| **Corps**       | Inter  | 1rem (16px)     | 400 (Regular)   | 1.5              |
| **Petit texte** | Inter  | 0.875rem (14px) | 400             | 1.5              |
| **Label**       | Inter  | 0.75rem (12px)  | 500 (Medium)    | 1.4              |

- **Police**: Inter (Google Fonts) - moderne et lisible
- **Fallback**: system-ui, sans-serif

#### Tâches Phase 4

- [ ] **4.1** Configurer les variables CSS (custom properties) pour les couleurs
- [ ] **4.2** Intégrer la police Inter via Google Fonts
- [ ] **4.3** Créer les composants réutilisables (Button, Input, Card)
- [ ] **4.4** Design responsive (mobile/desktop)
- [ ] **4.5** Animations et transitions (subtiles, 200-300ms)
- [ ] **4.6** États vides et feedback utilisateur
- [ ] **4.7** Accessibilité (ARIA labels, contrastes WCAG AA)

### Phase 5: Documentation & QA

- [ ] **5.1** Rédiger le README.md complet
- [ ] **5.2** Documenter les choix techniques (302, déduplication, rate limiting)
- [ ] **5.3** Tester l'installation from scratch
- [ ] **5.4** Vérifier les types TypeScript
- [ ] **5.5** Tests manuels des flux principaux

### Phase 6: Bonus (Optionnel)

- [ ] **6.1** Endpoint de statistiques détaillées
- [ ] **6.2** QR Code génération
- [ ] **6.3** Historique des URLs (localStorage)

---

## 📝 Hypothèses et Raccourcis

### Hypothèses retenues:

1. URLs supportées: HTTP et HTTPS uniquement
2. Pas de gestion d'utilisateurs (anonyme)
3. Pas d'expiration des URLs
4. **Une seule URL courte par URL longue** (contrainte DB + logique métier)

### Raccourcis acceptables:

1. SQLite pour la simplicité locale (migration PostgreSQL facile)
2. Pas de système d'authentification
3. Pas de validation avancée des URLs malveillantes
4. Rate limiting simple en mémoire (pas de Redis)

---

## 🚀 Prochaines Étapes suggérées (Post-MVP)

1. **Authentification** - Comptes utilisateurs pour gérer ses URLs
2. **Analytics** - Statistiques détaillées (géographie, device)
3. **Expiration** - URLs temporaires avec date d'expiration
4. **Custom Slugs** - Permettre aux users de choisir leur short code
5. **Rate Limiting avancé** - Avec Redis pour distributed rate limiting
6. **Cache Redis** - Pour les URLs populaires

---

## 📅 Date de création

Plan créé le : 21 Avril 2026
