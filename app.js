const { createServer } = require("node:http");
const config = require("./config");

let BOOKS = [
  { id: 1, title: "Kobzar1", author: "Shevchenko1", year: 1841 },
  { id: 2, title: "Kobzar2", author: "Shevchenko2", year: 1842 },
  { id: 3, title: "Kobzar3", author: "Shevchenko3", year: 1843 },
  { id: 4, title: "Kobzar4", author: "Shevchenko4", year: 1844 },
  
];

function getDate() {
  const now = new Date();
  const pad = (n) => n.toString().padStart(2, "0");

  return `${pad(now.getDate())}.${pad(now.getMonth() + 1)}.${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

function log(req, statusCode) {
  const message = `${req.method} ${req.url} | Status: ${statusCode}`;

  if (config.NODE_ENV === "development") {
    console.log(`[${getDate()}] [INFO] -> ${message}`);
  } else {
    if (statusCode >= 400) {
      console.log(`[${getDate()}] [ERROR] -> ${message}`);
    }
  }
}

const server = createServer((req, res) => {
  const method = req.method;
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  const pathname = parsedUrl.pathname;

  res.setHeader("Content-Type", "application/json");

  if (method === "GET" && pathname === "/health") {
    const data = {
      pid: process.pid,
      nodeVersion: process.version,
      platform: process.platform,
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
    };

    res.statusCode = 200;
    log(req, 200);
    return res.end(JSON.stringify(data));
  }

  if (method === "GET" && pathname === "/books") {
    const author = parsedUrl.searchParams.get("author");
    let result = [...BOOKS];

    if (author) {
      result = result.filter(
        (b) => b.author.toLowerCase() === author.toLowerCase()
      );
    }

    res.statusCode = 200;
    log(req, 200);
    return res.end(JSON.stringify(result));
  }

  if (method === "POST" && pathname === "/books") {
    let body = "";

    req.on("data", (chunk) => (body += chunk));

    req.on("end", () => {
      try {
        const data = JSON.parse(body);

        if (!data.title || !data.author || !data.year) {
          res.statusCode = 400;
          log(req, 400);
          return res.end(JSON.stringify({ error: "All fields required" }));
        }

        const newBook = {
          id: BOOKS.length ? BOOKS[BOOKS.length - 1].id + 1 : 1,
          title: data.title,
          author: data.author,
          year: data.year,
        };

        BOOKS.push(newBook);

        res.statusCode = 201;
        log(req, 201);
        res.end(JSON.stringify(newBook));
      } catch {
        res.statusCode = 400;
        log(req, 400);
        res.end(JSON.stringify({ error: "Invalid JSON" }));
      }
    });

    return;
  }

  if (method === "PATCH" && pathname.startsWith("/books/")) {
    const id = parseInt(pathname.split("/")[2]);
    let body = "";

    req.on("data", (chunk) => (body += chunk));

    req.on("end", () => {
      const index = BOOKS.findIndex((b) => b.id === id);

      if (index === -1) {
        res.statusCode = 404;
        log(req, 404);
        return res.end(JSON.stringify({ error: "Not found" }));
      }

      const updates = JSON.parse(body);

      if (updates.id) {
        res.statusCode = 400;
        log(req, 400);
        return res.end(JSON.stringify({ error: "Cannot update id" }));
      }

      BOOKS[index] = { ...BOOKS[index], ...updates };

      res.statusCode = 200;
      log(req, 200);
      res.end(JSON.stringify(BOOKS[index]));
    });

    return;
  }

  if (method === "DELETE" && pathname.startsWith("/books/")) {
    const id = parseInt(pathname.split("/")[2]);

    const initialLength = BOOKS.length;
    BOOKS = BOOKS.filter((b) => b.id !== id);

    if (BOOKS.length === initialLength) {
      res.statusCode = 404;
      log(req, 404);
      return res.end(JSON.stringify({ error: "Not found" }));
    }

    res.statusCode = 200;
    log(req, 200);
    return res.end(JSON.stringify({ message: "Deleted" }));
  }

  res.statusCode = 404;
  log(req, 404);
  res.end(JSON.stringify({ error: "Route not found" }));
});

function gracefulShutdown(signal) {
  console.log(`Received ${signal}`);

  server.close((err) => {
    if (err) {
      console.error("Error shutting down");
      process.exit(1);
    }
    console.log("Server closed");
    process.exit(0);
  });

  setTimeout(() => {
    console.error("Force shutdown");
    process.exit(1);
  }, 10000);
}

process.on("SIGINT", () => gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));

process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err.message);
  gracefulShutdown("uncaughtException");
});

process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err);
  gracefulShutdown("unhandledRejection");
});

server.listen(config.PORT, config.HOSTNAME, () => {
  console.log(`Server running at http://${config.HOSTNAME}:${config.PORT}`);
});