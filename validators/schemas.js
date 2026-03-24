const Ajv = require('ajv');

const ajv = new Ajv();

const configSchema = {
  type: 'object',
  properties: {
    PORT: { type: 'string', pattern: '^[0-9]+$' },
    HOSTNAME: { type: 'string' },
    NODE_ENV: { enum: ['development', 'production'] },
  },
  required: ['PORT', 'HOSTNAME', 'NODE_ENV'],
};

const bookSchema = {
  type: 'object',
  properties: {
    id: { type: 'number' },
    title: { type: 'string' },
    author: { type: 'string' },
    year: { type: 'number' },
  },
  required: ['id', 'title', 'author', 'year'],
};

const createBookSchema = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    author: { type: 'string' },
    year: { type: 'number' },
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

const querySchema = {
  type: 'object',
  properties: {
    author: { type: 'string' },
  },
};

const paramsIdSchema = {
  type: 'object',
  properties: {
    id: { type: 'string', pattern: '^[0-9]+$' },
  },
  required: ['id'],
};

module.exports = {
  ajv,
  configSchema,
  bookSchema,
  createBookSchema,
  updateBookSchema,
  querySchema,
  paramsIdSchema,
};
