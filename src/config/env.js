const envSchema = {
  type: 'object',
  required: ['PORT', 'HOSTNAME', 'NODE_ENV', 'ADMIN_API_KEY', 'CORS_ORIGIN'],
  properties: {
    PORT: {
      type: 'string',
      pattern: '^[0-9]+$',
      description: 'Server port',
    },
    HOSTNAME: {
      type: 'string',
      description: 'Server hostname',
    },
    NODE_ENV: {
      type: 'string',
      enum: ['development', 'production'],
      description: 'Environment mode',
    },
    ADMIN_API_KEY: {
      type: 'string',
      description: 'API key for protected endpoints',
    },
    CORS_ORIGIN: {
      type: 'string',
      description: 'CORS allowed origin',
    },
    EXTERNAL_API_URL: {
      type: 'string',
      default: 'http://127.0.0.1:3001',
      description: 'Base URL for the external reference API',
    },
    GITHUB_TOKEN: {
      type: 'string',
      description: 'Optional GitHub token for GitHub API requests',
    },
  },
};

export { envSchema };
