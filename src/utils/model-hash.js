import { createHash } from 'node:crypto';

function createModelHash(model) {
  return createHash('md5').update(JSON.stringify(model)).digest('hex');
}

export { createModelHash };
