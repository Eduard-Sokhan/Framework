require('module-alias/register');
const { NODE_ENV } = require('#config');

function getDate() {
  const now = new Date();
  const pad = (n) => n.toString().padStart(2, '0');

  return `${pad(now.getDate())}.${pad(now.getMonth() + 1)}.${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

function log(req, statusCode) {
  const message = `${req.method} ${req.url} | Status: ${statusCode}`;

  if (NODE_ENV === 'development') {
    console.log(`[${getDate()}] [INFO] -> ${message}`);
  } else {
    if (statusCode >= 400) {
      console.log(`[${getDate()}] [ERROR] -> ${message}`);
    }
  }
}

module.exports = { getDate, log };
