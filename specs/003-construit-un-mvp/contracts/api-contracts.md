# API Contracts: Application MVP pour Étudiants Animation 3D

**Created**: 2025-01-27  
**Feature**: [specs/003-construit-un-mvp/spec.md](specs/003-construit-un-mvp/spec.md)

## Base URL
```
https://api.publish3d.app/v1
```

## Authentication
Toutes les API nécessitent un JWT token dans le header Authorization:
```
Authorization: Bearer <jwt_token>
```

## Error Responses
Toutes les erreurs suivent ce format:
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": {}
  }
}
```

## Endpoints

### Authentication

#### POST /auth/register
Créer un nouveau compte utilisateur

**Request Body:**
```json
{
  "email": "student@example.com",
  "displayName": "John Doe",
  "rgpdConsent": true
}
```

**Response (201):**
```json
{
  "user": {
    "id": "uuid",
    "email": "student@example.com",
    "displayName": "John Doe",
    "createdAt": "2025-01-27T10:00:00Z"
  },
  "token": "jwt_token"
}
```

#### POST /auth/login
Connexion utilisateur

**Request Body:**
```json
{
  "email": "student@example.com"
}
```

**Response (200):**
```json
{
  "user": {
    "id": "uuid",
    "email": "student@example.com",
    "displayName": "John Doe",
    "lastLoginAt": "2025-01-27T10:00:00Z"
  },
  "token": "jwt_token"
}
```

### Social Media Integration

#### GET /social-accounts
Récupérer les comptes sociaux liés

**Response (200):**
```json
{
  "accounts": [
    {
      "id": "uuid",
      "platform": "instagram",
      "platformUserId": "instagram_user_id",
      "isActive": true,
      "connectedAt": "2025-01-27T10:00:00Z",
      "lastUsedAt": "2025-01-27T10:00:00Z"
    }
  ]
}
```

#### POST /social-accounts/connect
Connecter un compte social

**Request Body:**
```json
{
  "platform": "instagram",
  "authCode": "oauth_auth_code"
}
```

**Response (201):**
```json
{
  "account": {
    "id": "uuid",
    "platform": "instagram",
    "platformUserId": "instagram_user_id",
    "isActive": true,
    "connectedAt": "2025-01-27T10:00:00Z"
  }
}
```

#### DELETE /social-accounts/{accountId}
Déconnecter un compte social

**Response (204):**
No content

### Publications

#### POST /publications
Créer une nouvelle publication

**Request Body:**
```json
{
  "socialAccountIds": ["uuid1", "uuid2"],
  "localWorkId": "local_work_uuid",
  "metadata": {
    "description": "Mon œuvre 3D",
    "hashtags": ["#3D", "#animation"],
    "scheduledAt": "2025-01-28T14:00:00Z"
  }
}
```

**Response (201):**
```json
{
  "publications": [
    {
      "id": "uuid",
      "socialAccountId": "uuid1",
      "localWorkId": "local_work_uuid",
      "status": "pending",
      "scheduledAt": "2025-01-28T14:00:00Z",
      "metadata": {
        "description": "Mon œuvre 3D",
        "hashtags": ["#3D", "#animation"]
      }
    }
  ]
}
```

#### GET /publications
Récupérer l'historique des publications

**Query Parameters:**
- `limit`: number (default: 20)
- `offset`: number (default: 0)
- `status`: string (optional: pending, published, failed, scheduled)

**Response (200):**
```json
{
  "publications": [
    {
      "id": "uuid",
      "socialAccountId": "uuid1",
      "platform": "instagram",
      "localWorkId": "local_work_uuid",
      "status": "published",
      "publishedAt": "2025-01-27T10:00:00Z",
      "platformPostId": "instagram_post_id",
      "metadata": {
        "description": "Mon œuvre 3D",
        "hashtags": ["#3D", "#animation"]
      }
    }
  ],
  "pagination": {
    "total": 50,
    "limit": 20,
    "offset": 0
  }
}
```

#### GET /publications/{publicationId}/status
Récupérer le statut d'une publication

**Response (200):**
```json
{
  "publication": {
    "id": "uuid",
    "status": "published",
    "publishedAt": "2025-01-27T10:00:00Z",
    "platformPostId": "instagram_post_id",
    "errorMessage": null
  }
}
```

### CV Profile

#### GET /cv-profile
Récupérer le profil CV de l'utilisateur

**Response (200):**
```json
{
  "profile": {
    "id": "uuid",
    "shareToken": "secure_token",
    "isPublic": true,
    "lastUpdatedAt": "2025-01-27T10:00:00Z",
    "viewCount": 15,
    "metadata": {
      "title": "CV - John Doe",
      "description": "Étudiant en animation 3D"
    }
  }
}
```

#### POST /cv-profile
Créer ou mettre à jour le profil CV

**Request Body:**
```json
{
  "isPublic": true,
  "metadata": {
    "title": "CV - John Doe",
    "description": "Étudiant en animation 3D",
    "tags": ["3D", "animation", "étudiant"]
  }
}
```

**Response (201/200):**
```json
{
  "profile": {
    "id": "uuid",
    "shareToken": "secure_token",
    "isPublic": true,
    "lastUpdatedAt": "2025-01-27T10:00:00Z",
    "viewCount": 0,
    "metadata": {
      "title": "CV - John Doe",
      "description": "Étudiant en animation 3D",
      "tags": ["3D", "animation", "étudiant"]
    }
  }
}
```

#### GET /cv-profile/{shareToken}
Accéder à un CV partagé (endpoint public)

**Response (200):**
```json
{
  "profile": {
    "id": "uuid",
    "metadata": {
      "title": "CV - John Doe",
      "description": "Étudiant en animation 3D",
      "tags": ["3D", "animation", "étudiant"]
    },
    "lastUpdatedAt": "2025-01-27T10:00:00Z"
  },
  "cvData": {
    "personalInfo": {
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+33123456789"
    },
    "education": [
      {
        "degree": "Master Animation 3D",
        "school": "École d'Animation",
        "year": "2024"
      }
    ],
    "experience": [
      {
        "title": "Stagiaire 3D",
        "company": "Studio Animation",
        "period": "2023-2024"
      }
    ],
    "skills": ["Maya", "Blender", "After Effects"],
    "portfolio": ["work_uuid_1", "work_uuid_2"]
  }
}
```

### Content Protection

#### POST /protection/watermark
Générer un watermark pour une œuvre

**Request Body:**
```json
{
  "localWorkId": "local_work_uuid",
  "watermarkSettings": {
    "text": "© John Doe 2025",
    "position": "bottom-right",
    "opacity": 0.7,
    "fontSize": 16
  }
}
```

**Response (200):**
```json
{
  "watermarkedFile": {
    "filePath": "/protected/watermarked_file.jpg",
    "fileSize": 2048576,
    "protectionHash": "sha256_hash"
  }
}
```

#### POST /protection/metadata
Ajouter des métadonnées de protection

**Request Body:**
```json
{
  "localWorkId": "local_work_uuid",
  "metadata": {
    "copyright": "© John Doe 2025",
    "author": "John Doe",
    "contact": "john@example.com",
    "license": "All rights reserved"
  }
}
```

**Response (200):**
```json
{
  "protectedFile": {
    "filePath": "/protected/metadata_file.jpg",
    "fileSize": 2048576,
    "protectionHash": "sha256_hash"
  }
}
```

### User Management

#### GET /user/profile
Récupérer le profil utilisateur

**Response (200):**
```json
{
  "user": {
    "id": "uuid",
    "email": "student@example.com",
    "displayName": "John Doe",
    "createdAt": "2025-01-27T10:00:00Z",
    "lastLoginAt": "2025-01-27T10:00:00Z",
    "preferences": {
      "defaultHashtags": ["#3D", "#animation"],
      "privacyLevel": "public",
      "notificationSettings": {
        "email": true,
        "push": false
      }
    }
  }
}
```

#### PUT /user/profile
Mettre à jour le profil utilisateur

**Request Body:**
```json
{
  "displayName": "John Doe Updated",
  "preferences": {
    "defaultHashtags": ["#3D", "#animation", "#student"],
    "privacyLevel": "public",
    "notificationSettings": {
      "email": true,
      "push": true
    }
  }
}
```

**Response (200):**
```json
{
  "user": {
    "id": "uuid",
    "email": "student@example.com",
    "displayName": "John Doe Updated",
    "createdAt": "2025-01-27T10:00:00Z",
    "lastLoginAt": "2025-01-27T10:00:00Z",
    "preferences": {
      "defaultHashtags": ["#3D", "#animation", "#student"],
      "privacyLevel": "public",
      "notificationSettings": {
        "email": true,
        "push": true
      }
    }
  }
}
```

#### DELETE /user/profile
Supprimer le compte utilisateur (RGPD)

**Response (204):**
No content

## Rate Limiting
- 100 requests per minute per user
- 10 requests per minute for public endpoints
- 429 status code when limit exceeded

## Status Codes
- 200: Success
- 201: Created
- 204: No Content
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 429: Too Many Requests
- 500: Internal Server Error
