import { parse as parseCsv } from 'csv-parse/sync';

function normalizeImagePath(imageValue) {
  if (imageValue === undefined || imageValue === null || imageValue === '') {
    return null;
  }

  if (typeof imageValue !== 'string') {
    return imageValue;
  }

  try {
    const url = new URL(imageValue);
    return url.pathname || null;
  } catch {
    return imageValue;
  }
}

function normalizeImportedItem(rawItem) {
  return {
    title: rawItem.title,
    author: rawItem.author,
    year:
      typeof rawItem.year === 'string' && rawItem.year.trim() !== ''
        ? Number(rawItem.year)
        : rawItem.year,
    genre: rawItem.genre,
    image: normalizeImagePath(rawItem.image),
  };
}

function parseCsvItems(content) {
  const rows = parseCsv(content, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });

  return rows.map(normalizeImportedItem);
}

function parseJsonItems(content) {
  const parsed = JSON.parse(content);

  if (!Array.isArray(parsed)) {
    throw new Error('JSON import file must contain an array');
  }

  return parsed.map(normalizeImportedItem);
}

export { parseCsvItems, parseJsonItems };
