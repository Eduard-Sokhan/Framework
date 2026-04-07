import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

async function ensureDir(targetPath) {
  await mkdir(targetPath, { recursive: true });
}

async function readJsonFile(filePath, defaultValue = null) {
  try {
    const content = await readFile(filePath, 'utf8');
    return JSON.parse(content);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return defaultValue;
    }

    if (error instanceof SyntaxError) {
      error.statusCode = 500;
      error.message = `Invalid JSON in ${filePath}`;
    }

    throw error;
  }
}

async function writeJsonAtomic(filePath, payload) {
  const tempFilePath = filePath.replace(/\.json$/i, '.tmp.json');
  const json = `${JSON.stringify(payload, null, 2)}\n`;

  await ensureDir(dirname(filePath));

  try {
    await writeFile(tempFilePath, json, 'utf8');
    await rename(tempFilePath, filePath);
  } catch (error) {
    await rm(tempFilePath, { force: true }).catch(() => {});

    if (error.code === 'ENOENT') {
      error.message = `Target path does not exist for ${filePath}`;
    }

    if (error.code === 'EPERM' || error.code === 'EACCES') {
      error.message = `No permission to write ${filePath}`;
    }

    throw error;
  }
}

export { ensureDir, readJsonFile, writeJsonAtomic };
