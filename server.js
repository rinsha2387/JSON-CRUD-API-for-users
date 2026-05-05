const http = require("http");
const url = require("url");
require("dotenv").config();

const {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} = require("./controllers/user");

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  
  if (pathname === "/users" && method === "GET") {
    return getUsers(req, res);
  }

  const idMatch = pathname.match(/^\/users\/([a-zA-Z0-9-]+)$/);

  if (idMatch && method === "GET") {
    return getUserById(req, res, idMatch[1]);
  }

  
  if (pathname === "/users" && method === "POST") {
    return createUser(req, res);
  }

  
  if (idMatch && method === "PUT") {
    return updateUser(req, res, idMatch[1]);
  }

  
  if (idMatch && method === "DELETE") {
    return deleteUser(req, res, idMatch[1]);
  }

  
  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ message: "Route Not Found" }));
});

const PORT = Number(process.env.PORT) || 4000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});