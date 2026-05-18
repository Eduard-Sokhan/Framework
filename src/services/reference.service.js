import { setTimeout as delay } from 'node:timers/promises';

import { readJsonFile, writeJsonAtomic } from '../utils/file-storage.js';
import { referenceCacheFile } from '../utils/paths.js';

const CACHE_TTL_MS = 120_000;
const REQUEST_TIMEOUT_MS = 5_000;
const RETRY_DELAYS_MS = [1_000, 2_000, 4_000];

function getMissingGenreDetails() {
  return {
    id: null,
    name: null,
    ageRating: null,
  };
}

async function getCachedReferenceData() {
  const cache = await readJsonFile(referenceCacheFile, null);

  if (!cache || !cache.expiresAt || Date.now() > cache.expiresAt) {
    return null;
  }

  return cache.data;
}

async function fetchReferenceDataFromApi(baseUrl) {
  let lastError = null;

  for (let attempt = 0; attempt < RETRY_DELAYS_MS.length; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(`${baseUrl}/genres`, {
        signal: controller.signal,
      });

      if (!response.ok) {
        const error = new Error(
          `External service responded with status ${response.status}`
        );
        error.statusCode = response.status;
        throw error;
      }

      const data = await response.json();

      await writeJsonAtomic(referenceCacheFile, {
        expiresAt: Date.now() + CACHE_TTL_MS,
        data,
      });

      return data;
    } catch (error) {
      lastError = error;

      if (attempt < RETRY_DELAYS_MS.length - 1) {
        await delay(RETRY_DELAYS_MS[attempt]);
      }
    } finally {
      clearTimeout(timeout);
    }
  }

  throw lastError;
}

async function getReferenceData(baseUrl) {
  const cachedData = await getCachedReferenceData();

  if (cachedData) {
    return cachedData;
  }

  return fetchReferenceDataFromApi(baseUrl);
}

async function getGenreDetailsForItem(item, baseUrl) {
  const referenceData = await getReferenceData(baseUrl);
  const matchedGenre = referenceData.find(
    (genre) => genre.name.toLowerCase() === item.genre.toLowerCase()
  );

  if (!matchedGenre) {
    return getMissingGenreDetails();
  }

  return matchedGenre;
}

export {
  getGenreDetailsForItem,
  getMissingGenreDetails,
  getReferenceData,
  fetchReferenceDataFromApi,
};
