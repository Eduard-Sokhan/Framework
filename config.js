require('dotenv/config');
const { ajv, configSchema } = require('#validators/schemas.js');

const validateConfig = ajv.compile(configSchema);

const env = {
  PORT: process.env.PORT,
  HOSTNAME: process.env.HOSTNAME,
  NODE_ENV: process.env.NODE_ENV,
};

const valid = validateConfig(env);

if (!valid) {
  console.error('Config validation errors:', validateConfig.errors);
  process.exit(1);
}

const PORT = parseInt(env.PORT);
const HOSTNAME = env.HOSTNAME;
const NODE_ENV = env.NODE_ENV;

module.exports = { PORT, HOSTNAME, NODE_ENV };
