function buildImageUrl(request, imagePath) {
  if (!imagePath) {
    return null;
  }

  if (/^https?:\/\//i.test(imagePath)) {
    return imagePath;
  }

  const normalizedPath = imagePath.startsWith('/')
    ? imagePath
    : `/${imagePath}`;
  return `${request.protocol}://${request.host}${normalizedPath}`;
}

function serializeItem(request, item) {
  return {
    ...item,
    image: buildImageUrl(request, item.image),
  };
}

export { buildImageUrl, serializeItem };
