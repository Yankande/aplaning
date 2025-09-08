import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { Express } from 'express';

// Configuration de base pour Swagger
const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Gestion de Rendez-vous',
      version: '1.0.0',
      description: `
        API complète pour la gestion de rendez-vous inspirée de France Visa.
        
        ## Fonctionnalités principales
        - **Authentification** : Inscription, connexion, gestion des tokens JWT
        - **Gestion des types de RDV** : CRUD complet avec formulaires dynamiques
        - **Rendez-vous** : Création, modification, annulation, suivi
        - **Créneaux** : Gestion des disponibilités et planification
        - **Utilisateurs** : Gestion des profils clients, opérateurs et admins
        
        ## Architecture
        - **Backend** : Node.js + Express + TypeScript + MongoDB
        - **Frontend** : React + TypeScript + Vite + Redux + Tailwind CSS
        - **Base de données** : MongoDB avec Mongoose
        - **Authentification** : JWT avec refresh tokens
        
        ## Sécurité
        - Validation des données avec Joi
        - Protection CORS et Helmet
        - Rate limiting
        - Hash des mots de passe avec bcrypt
        
        ## Utilisation
        1. Créer un compte ou se connecter
        2. Récupérer le token JWT
        3. Utiliser le token dans l'en-tête Authorization: Bearer <token>
        4. Accéder aux endpoints selon vos permissions
      `,
      contact: {
        name: 'Équipe de développement',
        email: 'dev@planning-app.com'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: process.env.API_URL || 'http://localhost:5000',
        description: 'Serveur de développement'
      },
      {
        url: 'https://api.planning-app.com',
        description: 'Serveur de production'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Token JWT obtenu via l\'endpoint de connexion'
        }
      },
      schemas: {
        // Schémas d'authentification
        LoginRequest: {
          type: 'object',
          required: ['email', 'motDePasse'],
          properties: {
            email: {
              type: 'string',
              format: 'email',
              example: 'client@example.com',
              description: 'Adresse email de l\'utilisateur'
            },
            motDePasse: {
              type: 'string',
              minLength: 8,
              example: 'MonMotDePasse123!',
              description: 'Mot de passe (min 8 caractères, avec majuscule, minuscule et chiffre)'
            }
          }
        },
        RegisterRequest: {
          type: 'object',
          required: ['email', 'motDePasse', 'nom', 'prenom'],
          properties: {
            email: {
              type: 'string',
              format: 'email',
              example: 'nouveau@example.com'
            },
            motDePasse: {
              type: 'string',
              minLength: 8,
              example: 'MonMotDePasse123!'
            },
            nom: {
              type: 'string',
              minLength: 2,
              maxLength: 50,
              example: 'Dupont'
            },
            prenom: {
              type: 'string',
              minLength: 2,
              maxLength: 50,
              example: 'Marie'
            },
            telephone: {
              type: 'string',
              pattern: '^[0-9+\\-\\s()]+$',
              example: '0123456789'
            }
          }
        },
        TokenResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true
            },
            message: {
              type: 'string',
              example: 'Connexion réussie'
            },
            data: {
              type: 'object',
              properties: {
                accessToken: {
                  type: 'string',
                  example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
                },
                refreshToken: {
                  type: 'string',
                  example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
                },
                user: {
                  $ref: '#/components/schemas/User'
                }
              }
            }
          }
        },
        
        // Schémas des entités
        User: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              example: '66a1234567890abcdef12345'
            },
            email: {
              type: 'string',
              format: 'email',
              example: 'client@example.com'
            },
            nom: {
              type: 'string',
              example: 'Dupont'
            },
            prenom: {
              type: 'string',
              example: 'Marie'
            },
            telephone: {
              type: 'string',
              example: '0123456789'
            },
            role: {
              type: 'string',
              enum: ['CLIENT', 'ADMIN', 'OPERATEUR'],
              example: 'CLIENT'
            },
            emailVerifie: {
              type: 'boolean',
              example: true
            },
            actif: {
              type: 'boolean',
              example: true
            },
            dateCreation: {
              type: 'string',
              format: 'date-time',
              example: '2024-01-15T10:30:00Z'
            },
            dernierLogin: {
              type: 'string',
              format: 'date-time',
              example: '2024-01-20T14:30:00Z'
            }
          }
        },
        
        TypeRendezVous: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              example: '66a1234567890abcdef12346'
            },
            nom: {
              type: 'string',
              example: 'Consultation générale'
            },
            description: {
              type: 'string',
              example: 'Rendez-vous de consultation générale pour tout type de demande'
            },
            duree: {
              type: 'integer',
              minimum: 5,
              maximum: 480,
              example: 30,
              description: 'Durée en minutes'
            },
            couleur: {
              type: 'string',
              pattern: '^#[0-9A-F]{6}$',
              example: '#0066CC'
            },
            icone: {
              type: 'string',
              example: 'user-check'
            },
            prix: {
              type: 'number',
              minimum: 0,
              example: 0
            },
            formulaire: {
              $ref: '#/components/schemas/FormulaireConfig'
            },
            actif: {
              type: 'boolean',
              example: true
            },
            ordre: {
              type: 'integer',
              example: 1
            },
            dateCreation: {
              type: 'string',
              format: 'date-time'
            },
            dateModification: {
              type: 'string',
              format: 'date-time'
            }
          }
        },
        
        FormulaireConfig: {
          type: 'object',
          properties: {
            champs: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/ChampFormulaire'
              }
            }
          }
        },
        
        ChampFormulaire: {
          type: 'object',
          required: ['id', 'type', 'label'],
          properties: {
            id: {
              type: 'string',
              example: 'motif'
            },
            type: {
              type: 'string',
              enum: ['text', 'email', 'tel', 'textarea', 'select', 'checkbox', 'radio', 'date', 'file'],
              example: 'textarea'
            },
            label: {
              type: 'string',
              example: 'Motif de la consultation'
            },
            placeholder: {
              type: 'string',
              example: 'Décrivez brièvement le motif de votre rendez-vous'
            },
            requis: {
              type: 'boolean',
              example: true
            },
            options: {
              type: 'array',
              items: {
                type: 'string'
              },
              example: ['Option 1', 'Option 2', 'Option 3']
            },
            validation: {
              type: 'object',
              properties: {
                min: { type: 'number' },
                max: { type: 'number' },
                pattern: { type: 'string' },
                message: { type: 'string' }
              }
            }
          }
        },
        
        RendezVous: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              example: '66a1234567890abcdef12347'
            },
            typeRdv: {
              $ref: '#/components/schemas/TypeRendezVous'
            },
            dateHeure: {
              type: 'string',
              format: 'date-time',
              example: '2024-01-25T10:00:00Z'
            },
            duree: {
              type: 'integer',
              example: 30
            },
            statut: {
              type: 'string',
              enum: ['EN_ATTENTE', 'CONFIRME', 'ANNULE', 'REPORTE', 'TERMINE', 'NON_PRESENTE'],
              example: 'CONFIRME'
            },
            client: {
              $ref: '#/components/schemas/User'
            },
            informationsClient: {
              type: 'object',
              properties: {
                nom: { type: 'string', example: 'Anonyme' },
                prenom: { type: 'string', example: 'Client' },
                email: { type: 'string', example: 'anonyme@example.com' },
                telephone: { type: 'string', example: '0123456799' }
              }
            },
            notes: {
              type: 'string',
              example: 'Client régulier, préfère les créneaux du matin'
            },
            notesInternes: {
              type: 'string',
              example: 'À rappeler la veille pour confirmer'
            },
            prix: {
              type: 'number',
              example: 0
            },
            paye: {
              type: 'boolean',
              example: false
            },
            dateCreation: {
              type: 'string',
              format: 'date-time'
            },
            dateModification: {
              type: 'string',
              format: 'date-time'
            }
          }
        },
        
        // Schémas de réponse
        ApiResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true
            },
            message: {
              type: 'string',
              example: 'Opération réussie'
            },
            data: {
              type: 'object',
              description: 'Données de la réponse'
            }
          }
        },
        
        ApiError: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false
            },
            message: {
              type: 'string',
              example: 'Une erreur est survenue'
            },
            error: {
              type: 'string',
              example: 'Détails de l\'erreur'
            },
            erreurs: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  champ: { type: 'string', example: 'email' },
                  message: { type: 'string', example: 'Format d\'email invalide' }
                }
              }
            }
          }
        },
        
        PaginationResponse: {
          allOf: [
            { $ref: '#/components/schemas/ApiResponse' },
            {
              type: 'object',
              properties: {
                pagination: {
                  type: 'object',
                  properties: {
                    page: { type: 'integer', example: 1 },
                    limite: { type: 'integer', example: 20 },
                    total: { type: 'integer', example: 100 },
                    pages: { type: 'integer', example: 5 }
                  }
                }
              }
            }
          ]
        },
        
        StatistiquesRendezVous: {
          type: 'object',
          properties: {
            total: {
              type: 'integer',
              example: 150
            },
            parStatut: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  _id: { type: 'string', example: 'CONFIRME' },
                  count: { type: 'integer', example: 45 }
                }
              }
            },
            parType: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  _id: { type: 'string', example: 'Consultation générale' },
                  count: { type: 'integer', example: 30 }
                }
              }
            },
            chiffreAffaires: {
              type: 'number',
              example: 1250.50
            }
          }
        }
      },
      
      parameters: {
        idParam: {
          name: 'id',
          in: 'path',
          required: true,
          description: 'Identifiant MongoDB',
          schema: {
            type: 'string',
            pattern: '^[0-9a-fA-F]{24}$',
            example: '66a1234567890abcdef12345'
          }
        },
        pageParam: {
          name: 'page',
          in: 'query',
          description: 'Numéro de page',
          schema: {
            type: 'integer',
            minimum: 1,
            default: 1,
            example: 1
          }
        },
        limiteParam: {
          name: 'limite',
          in: 'query',
          description: 'Nombre d\'éléments par page',
          schema: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 20,
            example: 20
          }
        },
        dateDebutParam: {
          name: 'dateDebut',
          in: 'query',
          description: 'Date de début pour filtrer',
          schema: {
            type: 'string',
            format: 'date',
            example: '2024-01-01'
          }
        },
        dateFinParam: {
          name: 'dateFin',
          in: 'query',
          description: 'Date de fin pour filtrer',
          schema: {
            type: 'string',
            format: 'date',
            example: '2024-01-31'
          }
        }
      },
      
      responses: {
        Success: {
          description: 'Opération réussie',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ApiResponse'
              }
            }
          }
        },
        NotFound: {
          description: 'Ressource non trouvée',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ApiError'
              },
              example: {
                success: false,
                message: 'Ressource non trouvée'
              }
            }
          }
        },
        BadRequest: {
          description: 'Données invalides',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ApiError'
              },
              example: {
                success: false,
                message: 'Données invalides',
                erreurs: [
                  {
                    champ: 'email',
                    message: 'Format d\'email invalide'
                  }
                ]
              }
            }
          }
        },
        Unauthorized: {
          description: 'Non autorisé - Token manquant ou invalide',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ApiError'
              },
              example: {
                success: false,
                message: 'Token d\'accès requis'
              }
            }
          }
        },
        Forbidden: {
          description: 'Accès interdit - Permissions insuffisantes',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ApiError'
              },
              example: {
                success: false,
                message: 'Accès refusé - permissions insuffisantes'
              }
            }
          }
        },
        InternalError: {
          description: 'Erreur interne du serveur',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ApiError'
              },
              example: {
                success: false,
                message: 'Erreur interne du serveur'
              }
            }
          }
        }
      }
    },
    
    tags: [
      {
        name: 'Authentification',
        description: 'Gestion de l\'authentification et des utilisateurs'
      },
      {
        name: 'Types de RDV',
        description: 'Gestion des types de rendez-vous et formulaires'
      },
      {
        name: 'Rendez-vous',
        description: 'Gestion des rendez-vous et créneaux'
      },
      {
        name: 'Utilisateurs',
        description: 'Gestion des profils utilisateurs'
      },
      {
        name: 'Statistiques',
        description: 'Rapports et analyses'
      },
      {
        name: 'Système',
        description: 'Endpoints système et utilitaires'
      }
    ],
    
    security: [
      {
        bearerAuth: []
      }
    ]
  },
  apis: [
    './src/routes/*.ts',
    './src/controllers/*.ts'
  ]
};

// Générer la spécification Swagger
const specs = swaggerJsdoc(options);

// Fonction pour configurer Swagger dans l'app Express
export const setupSwagger = (app: Express): void => {
  // Options pour Swagger UI
  const swaggerUiOptions = {
    explorer: true,
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
      filter: true,
      showExtensions: true,
      showCommonExtensions: true,
      defaultModelsExpandDepth: 2,
      defaultModelExpandDepth: 2,
      docExpansion: 'none',
      syntaxHighlight: {
        activate: true,
        theme: 'agate'
      }
    },
    customCss: `
      .swagger-ui .topbar { display: none; }
      .swagger-ui .info h1 { color: #0066CC; }
      .swagger-ui .info { margin: 20px 0; }
      .swagger-ui .scheme-container { background: #f8f9fa; padding: 15px; border-radius: 8px; }
    `,
    customSiteTitle: 'API Planning RDV - Documentation',
    customfavIcon: '/favicon.ico'
  };

  // Ajout : charger swagger.yaml si présent
  let swaggerDocument = specs;
  try {
    const fs = require('fs');
    const yaml = require('js-yaml');
    if (fs.existsSync('./swagger.yaml')) {
      swaggerDocument = yaml.load(fs.readFileSync('./swagger.yaml', 'utf8'));
    }
  } catch (e) {
    // fallback : specs
  }

  // Servir la documentation Swagger
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, swaggerUiOptions));

  // Endpoint pour récupérer le JSON de la spécification
  app.get('/api-docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerDocument);
  });

  console.log('📚 Documentation Swagger disponible sur : /api-docs');
};

export { specs };
