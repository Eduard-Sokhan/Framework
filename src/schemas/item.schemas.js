const nullableString = {
  type: 'string',
  nullable: true,
};

const nullableNumber = {
  type: 'number',
  nullable: true,
};

const itemSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    id: { type: 'number' },
    title: { type: 'string' },
    author: { type: 'string' },
    year: { type: 'number' },
    genre: { type: 'string' },
    image: nullableString,
    countOfPages: { type: 'number' },
  },
  required: ['id', 'title', 'author', 'year', 'genre', 'image', 'countOfPages'],
};

const createItemSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    title: { type: 'string' },
    author: { type: 'string' },
    year: { type: 'number' },
    genre: { type: 'string' },
    image: nullableString,
    countOfPages: { type: 'number' },
  },
  required: ['title', 'author', 'year', 'genre'],
};

const updateItemSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    title: { type: 'string' },
    author: { type: 'string' },
    year: { type: 'number' },
    genre: { type: 'string' },
    image: nullableString,
    countOfPages: { type: 'number' },
  },
};

const itemParamsSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    id: { type: 'string', pattern: '^[0-9]+$' },
  },
  required: ['id'],
};

const itemQuerySchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    author: { type: 'string' },
    genre: { type: 'string' },
  },
};

const paginatedItemQuerySchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    author: { type: 'string' },
    genre: { type: 'string' },
    page: { type: 'integer', minimum: 1, default: 1 },
    limit: { type: 'integer', minimum: 1, default: 10 },
  },
};

const errorResponseSchema = {
  type: 'object',
  properties: {
    error: { type: 'string' },
    message: { type: 'string' },
  },
};

const deleteResponseSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    message: { type: 'string' },
  },
  required: ['message'],
};

const importReportSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    imported: { type: 'number' },
    rejected: { type: 'number' },
    errors: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          row: { type: 'number' },
          reason: { type: 'string' },
        },
        required: ['row', 'reason'],
      },
    },
  },
  required: ['imported', 'rejected', 'errors'],
};

const imageUploadResponseSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    message: { type: 'string' },
    image: nullableString,
  },
  required: ['message', 'image'],
};

const genreDetailsSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    id: {
      ...nullableNumber,
    },
    name: nullableString,
    ageRating: {
      ...nullableNumber,
    },
  },
  required: ['id', 'name', 'ageRating'],
};

const itemDetailsSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ...itemSchema.properties,
    genreDetails: genreDetailsSchema,
  },
  required: [...itemSchema.required, 'genreDetails'],
};

const paginatedItemsResponseSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    data: {
      type: 'array',
      items: itemSchema,
    },
    total: { type: 'number' },
    page: { type: 'number' },
    limit: { type: 'number' },
    totalPages: { type: 'number' },
  },
  required: ['data', 'total', 'page', 'limit', 'totalPages'],
};

const githubSharedReposQuerySchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    repo: { type: 'string' },
  },
  required: ['repo'],
};

const githubSharedRepoSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    fullName: { type: 'string' },
    htmlUrl: { type: 'string' },
    description: {
      ...nullableString,
    },
    sharedContributors: { type: 'number' },
  },
  required: ['fullName', 'htmlUrl', 'description', 'sharedContributors'],
};

const githubSharedReposResponseSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    repo: { type: 'string' },
    contributorsAnalyzed: { type: 'number' },
    related: {
      type: 'array',
      items: githubSharedRepoSchema,
    },
  },
  required: ['repo', 'contributorsAnalyzed', 'related'],
};

const healthResponseSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    status: { type: 'string' },
  },
  required: ['status'],
};

const healthDetailsSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    pid: { type: 'number' },
    nodeVersion: { type: 'string' },
    platform: { type: 'string' },
    uptime: { type: 'number' },
    memoryUsage: { type: 'object' },
  },
  required: ['pid', 'nodeVersion', 'platform', 'uptime', 'memoryUsage'],
};

export {
  itemSchema,
  createItemSchema,
  updateItemSchema,
  itemParamsSchema,
  itemQuerySchema,
  paginatedItemQuerySchema,
  errorResponseSchema,
  deleteResponseSchema,
  importReportSchema,
  imageUploadResponseSchema,
  itemDetailsSchema,
  paginatedItemsResponseSchema,
  githubSharedReposQuerySchema,
  githubSharedReposResponseSchema,
  healthResponseSchema,
  healthDetailsSchema,
};
