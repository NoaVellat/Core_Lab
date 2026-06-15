# Corelab — Learning Management System

Un LMS full-stack construit avec la stack MERN. Il repose sur trois piliers : l'administration (gestion des utilisateurs, accès aux cours), la création de contenu (leçons, quiz, planification) et l'expérience d'apprentissage (suivi de progression, notifications).

---

## Prérequis

| Outil | Version minimale |
|-------|-----------------|
| Node.js | 18 |
| pnpm | 8 |
| MongoDB | 6 (local) ou une URI MongoDB Atlas |

Installer pnpm si besoin :

```bash
npm install -g pnpm
```

---

## Installation

```bash
# 1. Cloner le dépôt
git clone <url-du-repo>
cd corelab

# 2. Installer toutes les dépendances (client + serveur en une seule commande)
pnpm install

# 3. Créer le fichier d'environnement à la racine
cp .env.example .env
```

Ouvrir `.env` et renseigner les valeurs (voir la section [Variables d'environnement](#variables-denvironnement) ci-dessous).

---

## Variables d'environnement

Fichier : `server/.env`

| Variable | Description | Exemple |
|----------|-------------|---------|
| `MONGO_URI` | Chaîne de connexion MongoDB | `mongodb://localhost:27017/corelab` |
| `JWT_SECRET` | Secret utilisé pour signer les tokens | une longue chaîne aléatoire |
| `JWT_EXPIRES_IN` | Durée de vie du token | `7d` |
| `PORT` | Port de l'API (garder 4242) | `4242` |

---

## Démarrage (développement)

Ouvrir deux terminaux :

```bash
# Terminal 1 — API (port 4242)
pnpm --filter corelab-server dev

# Terminal 2 — Frontend (port 3000)
pnpm --filter corelab-client dev
```

Le serveur de développement Vite redirige automatiquement tous les appels `/api` vers `http://localhost:4242`, aucune configuration CORS supplémentaire n'est nécessaire côté client.

Ouvrir [http://localhost:3000](http://localhost:3000).

---

## Démarrage (production)

```bash
# Compiler le client
pnpm --filter corelab-client build

# Démarrer l'API
pnpm --filter corelab-server start
```

---

## Initialisation de la base de données

Avant la première connexion, il faut au moins un compte administrateur. Le script de seed en crée un s'il n'existe pas déjà :

```bash
cd server
node scripts/seed-admin.js [email] [mot_de_passe]
# valeurs par défaut : admin@corelab.com / Admin1234!
```

Pour charger un jeu de données complet (cours, leçons, quiz, étudiants exemple) :

```bash
node scripts/seed-demo.js
```

---

## Lancer les tests

```bash
pnpm --filter corelab-server test
# ou depuis la racine :
pnpm test
```

Les tests utilisent Jest + Supertest avec une base MongoDB en mémoire, aucune base réelle n'est nécessaire.

Routes couvertes : authentification, import d'utilisateurs, leçons, quiz.

---

## Stack technique

| Couche | Technologie |
|--------|-------------|
| Frontend | React 18, Vite, TypeScript |
| Style | Tailwind CSS v4, shadcn/ui, MUI |
| Routing | React Router v7 |
| Client HTTP | Axios (intercepteur JWT inclus) |
| Backend | Node.js, Express.js (ESM) |
| Base de données | MongoDB + Mongoose |
| Authentification | JWT (`jsonwebtoken`) + bcrypt (cost factor 10) |
| Validation | Zod |
| Upload de fichiers | Multer (stockage mémoire) |
| Tâches planifiées | node-cron |
| Tests | Jest + Supertest + mongodb-memory-server |

---

## Structure du projet

```
corelab/
├── client/
│   └── src/
│       ├── app/
│       │   ├── components/
│       │   │   ├── auth/        # PrivateRoute (garde par rôle)
│       │   │   ├── layout/      # Navbar, Sidebar
│       │   │   └── ui/          # Composants shadcn/ui
│       │   └── pages/
│       │       ├── admin/       # Dashboard, utilisateurs, cours, éditeur leçon, créateur quiz
│       │       └── student/     # Dashboard, liste cours, lecteur leçon, quiz, progression
│       ├── context/             # AuthContext (stockage + décodage JWT)
│       ├── hooks/               # useAuth
│       └── services/            # Instance Axios avec intercepteur de token
└── server/
    ├── src/
    │   ├── config/              # Connexion MongoDB
    │   ├── controllers/         # Gestionnaires de routes
    │   ├── jobs/                # Cron job de notifications
    │   ├── middlewares/         # authenticate, authorize, validate (Zod)
    │   ├── models/              # Schémas Mongoose (voir ci-dessous)
    │   └── routes/              # Routeurs Express
    ├── scripts/                 # seed-admin.js, seed-demo.js
    └── tests/                   # Suites de tests Jest
```

---

## Modèles de données

| Modèle | Rôle |
|--------|------|
| `User` | Email, mot de passe haché, rôle (admin/student), flag première connexion |
| `Course` | Titre, description, étudiants inscrits, liste de leçons ordonnées |
| `Lesson` | Contenu HTML, cours parent, date de mise à disposition (`availableAt`) |
| `Quiz` | Questions avec options et bonnes réponses, seuil de réussite (%) |
| `QuizAttempt` | Réponses de l'étudiant, score, résultat pass/fail, horodatage |
| `Notification` | Alertes in-app liées à un utilisateur et une leçon |

---

## Routes de l'API

Toutes les routes protégées nécessitent un header `Authorization: Bearer <token>`.  
`[admin]` = rôle administrateur requis. `[student]` = rôle étudiant requis. `[auth]` = tout utilisateur authentifié.

### Authentification — `/api/auth`

| Méthode | Chemin | Accès | Description |
|---------|--------|-------|-------------|
| POST | `/login` | public | Retourne un JWT |
| POST | `/register` | public | Créer un compte |
| POST | `/forgot-password` | public | Envoyer un token de réinitialisation |
| POST | `/reset-password` | public | Appliquer le token de réinitialisation |
| POST | `/set-password` | [auth] | Choix du mot de passe à la première connexion |

### Utilisateurs — `/api/users`

| Méthode | Chemin | Accès | Description |
|---------|--------|-------|-------------|
| GET | `/` | [admin] | Lister tous les utilisateurs |
| POST | `/import` | [admin] | Import en masse depuis un fichier CSV |
| DELETE | `/:id` | [admin] | Supprimer un utilisateur |

### Cours — `/api/courses`

| Méthode | Chemin | Accès | Description |
|---------|--------|-------|-------------|
| GET | `/` | [auth] | Lister les cours (filtrés selon le rôle) |
| GET | `/:id` | [auth] | Récupérer un cours avec ses leçons |
| POST | `/` | [admin] | Créer un cours |
| PUT | `/:id` | [admin] | Modifier un cours |
| DELETE | `/:id` | [admin] | Supprimer un cours |
| POST | `/:id/enroll` | [admin] | Inscrire / désinscrire des étudiants |

### Leçons — `/api/lessons`

| Méthode | Chemin | Accès | Description |
|---------|--------|-------|-------------|
| POST | `/` | [admin] | Créer une leçon (import HTML + date `availableAt`) |
| GET | `/:id` | [auth] | Récupérer le contenu d'une leçon (respecte `availableAt`) |
| PUT | `/:id` | [admin] | Modifier le contenu ou la date de diffusion |
| DELETE | `/:id` | [admin] | Supprimer une leçon |

### Quiz — `/api/quizzes`

| Méthode | Chemin | Accès | Description |
|---------|--------|-------|-------------|
| POST | `/` | [admin] | Importer un quiz depuis un fichier JSON ou CSV |
| GET | `/:id` | [auth] | Récupérer un quiz (les bonnes réponses ne sont pas exposées aux étudiants) |
| PUT | `/:id` | [admin] | Modifier un quiz |
| POST | `/:id/attempt` | [student] | Soumettre des réponses et obtenir le score |
| GET | `/:id/attempt` | [auth] | Récupérer la dernière tentative de l'utilisateur courant |

### Progression — `/api/progress`

| Méthode | Chemin | Accès | Description |
|---------|--------|-------|-------------|
| GET | `/` | [student] | Progression globale sur tous les cours inscrits |

### Résultats — `/api/admin/results`

| Méthode | Chemin | Accès | Description |
|---------|--------|-------|-------------|
| GET | `/` | [admin] | Toutes les tentatives de quiz avec les scores des étudiants |

### Notifications — `/api/notifications`

| Méthode | Chemin | Accès | Description |
|---------|--------|-------|-------------|
| GET | `/` | [auth] | Récupérer les notifications de l'utilisateur courant |
| PATCH | `/:id/read` | [auth] | Marquer une notification comme lue |

---

## Rôles

**Administrateur**
- Importe des utilisateurs depuis un fichier CSV
- Crée et gère les cours, les leçons (HTML) et les quiz (JSON/CSV)
- Inscrit des étudiants à des cours
- Définit une date de mise à disposition par leçon et un seuil de réussite par quiz
- Consulte les résultats de tous les étudiants

**Étudiant**
- Accède uniquement aux cours auxquels il est inscrit
- Consulte les leçons une fois leur date `availableAt` atteinte
- Passe les quiz et voit son score ainsi que le résultat pass/fail
- Suit sa progression globale depuis un tableau de bord dédié
- Reçoit une notification in-app dès qu'une nouvelle leçon est disponible

À la première connexion, un étudiant doit choisir un nouveau mot de passe avant d'accéder au contenu.

---

## Format d'import des quiz

Les quiz peuvent être importés depuis un fichier JSON ou un fichier CSV.

**Exemple JSON :**

```json
[
  {
    "prompt": "Que signifie HTML ?",
    "options": ["HyperText Markup Language", "Home Tool Markup Language", "Hyperlinks and Text Markup Language"],
    "correctAnswers": [0]
  },
  {
    "prompt": "Quelle balise représente un paragraphe ?",
    "options": ["<div>", "<p>", "<span>", "<section>"],
    "correctAnswers": [1]
  }
]
```

`correctAnswers` est un tableau d'indices (base 0), ce qui permet plusieurs bonnes réponses par question.

**Exemple CSV :**

```
prompt,option0,option1,option2,option3,correctAnswers
Que signifie HTML ?,HyperText Markup Language,Home Tool Markup Language,Hyperlinks and Text Markup Language,,0
Quelle balise représente un paragraphe ?,<div>,<p>,<span>,<section>,1
```

Les colonnes `option0` à `option3` contiennent les choix de réponse. Les colonnes vides sont ignorées. `correctAnswers` accepte plusieurs indices séparés par des virgules (`0,2` pour les options 0 et 2).

---

## Format CSV d'import des utilisateurs

Le fichier envoyé à `POST /api/users/import` doit être un CSV avec au moins une colonne `email`. Un mot de passe temporaire est généré automatiquement et le flag `isFirstLogin` est activé afin que l'étudiant soit invité à le changer à sa première connexion.

```csv
email
alice@ecole.com
bob@ecole.com
charlie@ecole.com
```

---

## Sécurité

- Les mots de passe sont hachés avec bcrypt, cost factor 10.
- Les tokens JWT incluent une expiration (`JWT_EXPIRES_IN`). L'API vérifie la signature et l'expiration à chaque requête protégée.
- Les requêtes non authentifiées retournent `401`. Les requêtes authentifiées sur une route hors rôle retournent `403`.
- Tous les payloads entrants sont validés avec Zod avant d'atteindre la base de données.
- Le fichier `.env` est exclu du versionnement. Ne jamais committer de secrets.
