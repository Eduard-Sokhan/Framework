const { createServer } = require("node:http");

let BOOKS = [
  { id: 1, title: "Kobzar1", author: "Shevchenko1", year: 1841 },
  { id: 2, title: "Kobzar2", author: "Shevchenko2", year: 1842 },
  { id: 3, title: "Kobzar3", author: "Shevchenko3", year: 1843 },
  { id: 4, title: "Kobzar4", author: "Shevchenko4", year: 1844 },
];

const PORT = process.env.PORT || 3000;
const HOSTNAME = process.env.HOSTNAME || "localhost";

const server = createServer((req, res) => {
  const method = req.method;
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  const pathname = parsedUrl.pathname;

  res.setHeader("Content-Type", "application/json");

  if (method === "GET" && pathname === "/books") {
    const author = parsedUrl.searchParams.get("author");

    let result = [...BOOKS];

    if (author) {
      result = result.filter(
        (book) => book.author.toLowerCase() === author.toLowerCase()
      );
    }

    res.statusCode = 200;
    return res.end(JSON.stringify(result));
  }

  if (method === "POST" && pathname === "/books") {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });

    req.on("end", () => {
      try {
        const data = JSON.parse(body);

        if (!data.title || !data.author || !data.year) {
          res.statusCode = 400;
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
        res.end(JSON.stringify(newBook));
      } catch {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: "Invalid JSON" }));
      }
    });

    return;
  }


  if (method === "PATCH" && pathname.startsWith("/books/")) {
    const id = parseInt(pathname.split("/")[2]);
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });

    req.on("end", () => {
      const index = BOOKS.findIndex((b) => b.id === id);

      if (index === -1) {
        res.statusCode = 404;
        return res.end(JSON.stringify({ error: "Not found" }));
      }

      const updates = JSON.parse(body);

      if (updates.id) {
        res.statusCode = 400;
        return res.end(JSON.stringify({ error: "Cannot update id" }));
      }

      BOOKS[index] = { ...BOOKS[index], ...updates };

      res.statusCode = 200;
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
      return res.end(JSON.stringify({ error: "Not found" }));
    }

    res.statusCode = 200;
    return res.end(JSON.stringify({ message: "Deleted" }));
  }


  res.statusCode = 404;
  res.end(JSON.stringify({ error: "Route not found" }));
});

server.listen(PORT, HOSTNAME, () => {
  console.log(`Server running at http://${HOSTNAME}:${PORT}`);
});