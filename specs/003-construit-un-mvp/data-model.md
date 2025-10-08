# Data Model: Application MVP pour Étudiants Animation 3D

**Created**: 2025-01-27  
**Feature**: [specs/003-construit-un-mvp/spec.md](specs/003-construit-un-mvp/spec.md)

## Entity Definitions

### User (Étudiant)

**Purpose**: Représente un étudiant utilisateur de l'application

**Fields**:
- `id`: UUID (Primary Key)
- `email`: String (unique, required)
- `displayName`: String (required)
- `createdAt`: DateTime
- `lastLoginAt`: DateTime
- `preferences`: JSON (paramètres de publication, confidentialité)
- `rgpdConsent`: Boolean (required)
- `rgpdConsentDate`: DateTime

**Validation Rules**:
- Email format valide
- DisplayName entre 2-50 caractères
- RGPD consent obligatoire pour utilisation

**State Transitions**:
- `pending` → `active` (après validation email)
- `active` → `suspended` (en cas de violation RGPD)

### SocialAccount (Réseau Social)

**Purpose**: Comptes réseaux sociaux liés à un utilisateur

**Fields**:
- `id`: UUID (Primary Key)
- `userId`: UUID (Foreign Key → User)
- `platform`: Enum (instagram, linkedin, twitter, tiktok)
- `platformUserId`: String (ID utilisateur sur la plateforme)
- `accessToken`: String (encrypted)
- `refreshToken`: String (encrypted)
- `tokenExpiresAt`: DateTime
- `isActive`: Boolean
- `connectedAt`: DateTime
- `lastUsedAt`: DateTime

**Validation Rules**:
- Platform doit être dans la liste autorisée
- AccessToken chiffré obligatoire
- Un seul compte par plateforme par utilisateur

**State Transitions**:
- `connecting` → `connected` (après OAuth réussi)
- `connected` → `expired` (token expiré)
- `expired` → `connected` (refresh réussi)

### Publication

**Purpose**: Instance de publication d'une œuvre sur un réseau social

**Fields**:
- `id`: UUID (Primary Key)
- `userId`: UUID (Foreign Key → User)
- `socialAccountId`: UUID (Foreign Key → SocialAccount)
- `localWorkId`: String (référence locale côté client)
- `platformPostId`: String (ID du post sur la plateforme)
- `status`: Enum (pending, published, failed, scheduled)
- `scheduledAt`: DateTime (nullable)
- `publishedAt`: DateTime (nullable)
- `errorMessage`: String (nullable)
- `metadata`: JSON (hashtags, description, etc.)

**Validation Rules**:
- LocalWorkId doit référencer une œuvre existante côté client
- ScheduledAt doit être dans le futur si status=scheduled
- Status transitions valides uniquement

**State Transitions**:
- `pending` → `published` (publication réussie)
- `pending` → `failed` (erreur de publication)
- `scheduled` → `published` (publication programmée réussie)
- `scheduled` → `failed` (publication programmée échouée)

### CVProfile

**Purpose**: Profil CV partageable d'un utilisateur

**Fields**:
- `id`: UUID (Primary Key)
- `userId`: UUID (Foreign Key → User)
- `shareToken`: String (unique, pour URL partageable)
- `isPublic`: Boolean
- `lastUpdatedAt`: DateTime
- `viewCount`: Integer
- `metadata`: JSON (titre, description, tags)

**Validation Rules**:
- ShareToken unique et sécurisé
- Un seul profil public par utilisateur
- Metadata limité à 1KB

**State Transitions**:
- `draft` → `public` (activation du partage)
- `public` → `draft` (désactivation du partage)

## Local Storage Schema (Client-Side)

### Work (Œuvre)

**Purpose**: Création 3D stockée localement

**Fields**:
- `id`: String (local UUID)
- `title`: String
- `description`: String
- `filePath`: String (chemin local)
- `fileSize`: Number
- `fileType`: String (image/video)
- `createdAt`: DateTime
- `modifiedAt`: DateTime
- `tags`: Array<String>
- `protectionEnabled`: Boolean
- `watermarkSettings`: JSON

### CVData

**Purpose**: Données CV stockées localement

**Fields**:
- `personalInfo`: JSON (nom, email, téléphone, adresse)
- `education`: Array<JSON> (formations, diplômes)
- `experience`: Array<JSON> (stages, emplois)
- `skills`: Array<String>
- `portfolio`: Array<String> (références aux œuvres)
- `preferences`: JSON (thème, mise en page)

## Relationships

### User Relationships
- `User` 1:N `SocialAccount` (un utilisateur peut avoir plusieurs comptes sociaux)
- `User` 1:1 `CVProfile` (un utilisateur a un profil CV)
- `User` 1:N `Publication` (un utilisateur peut avoir plusieurs publications)

### SocialAccount Relationships
- `SocialAccount` 1:N `Publication` (un compte social peut avoir plusieurs publications)

### Local Storage Relationships
- `Work` N:N `Publication` (une œuvre peut être publiée plusieurs fois)
- `CVData` 1:1 `CVProfile` (les données CV correspondent au profil)

## Data Flow

### Publication Flow
1. Utilisateur sélectionne œuvre locale
2. Système crée entrée Publication avec status=pending
3. Système applique protection (watermark, métadonnées)
4. Système publie sur réseau social via API
5. Système met à jour status et platformPostId

### CV Sharing Flow
1. Utilisateur crée/met à jour CVData local
2. Système génère shareToken unique
3. Système crée CVProfile avec shareToken
4. Recruteur accède via URL avec shareToken
5. Système incrémente viewCount

## RGPD Compliance

### Data Minimization
- Seules les métadonnées essentielles sont stockées serveur
- CV et œuvres restent côté client
- Tokens OAuth chiffrés et révocables

### User Rights
- Droit à l'effacement: suppression complète du profil
- Droit à la portabilité: export des données locales
- Droit de rectification: modification des préférences
- Consentement explicite pour chaque traitement

### Data Retention
- Tokens OAuth: durée de validité de la plateforme
- Publications: 2 ans maximum
- Profils CV: jusqu'à suppression par utilisateur
- Logs: 1 an maximum
