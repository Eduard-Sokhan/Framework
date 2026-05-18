const bookSchema = {
  type: 'object',
  properties: {
    id: { type: 'number' },
    title: { type: 'string' },
    author: { type: 'string' },
    year: { type: 'number' },
    countOfPages: { type: 'number' },
  },
  required: ['id', 'title', 'author', 'year', 'countOfPages'],
};

const createBookSchema = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    author: { type: 'string' },
    year: { type: 'number' },
    countOfPages: { type: 'number' },
  },
  required: ['title', 'author', 'year'],
};

const updateBookSchema = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    author: { type: 'string' },
    year: { type: 'number' },
  },
  additionalProperties: false,
};

const getBookParamsSchema = {
  type: 'object',
  properties: {
    id: { type: 'string', pattern: '^[0-9]+$' },
  },
  required: ['id'],
};

const getBookQuerySchema = {
  type: 'object',
  properties: {
    author: { type: 'string' },
  },
};

const errorResponseSchema = {
  type: 'object',
  properties: {
    error: { type: 'string' },
    message: { type: 'string' },
  },
};

const healthResponseSchema = {
  type: 'object',
  properties: {
    status: { type: 'string' },
  },
};

const healthDetailsSchema = {
  type: 'object',
  properties: {
    pid: { type: 'number' },
    nodeVersion: { type: 'string' },
    platform: { type: 'string' },
    uptime: { type: 'number' },
    memoryUsage: { type: 'object' },
  },
};

export {
  bookSchema,
  createBookSchema,
  updateBookSchema,
  getBookParamsSchema,
  getBookQuerySchema,
  errorResponseSchema,
  healthResponseSchema,
  healthDetailsSchema,
};
