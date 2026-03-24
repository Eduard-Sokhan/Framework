
function log(request, statusCode) {
  if (request.log) {
    if (statusCode >= 400) {
      request.log.warn(`${request.method} ${request.url} - ${statusCode}`);
    } else {
      request.log.info(`${request.method} ${request.url} - ${statusCode}`);
    }
  }
}

export { log };
