const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const filepath = path.join(__dirname, "../data/users.json");


function readUsers() {
  const data = fs.readFileSync(filepath, "utf-8");
  return JSON.parse(data || "[]");
}


function writeUsers(users) {
  fs.writeFileSync(filepath, JSON.stringify(users, null, 2));
}


function getUsers(req, res) {
  const users = readUsers();

  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify(users));
}


function getUserById(req, res, id) {
  const users = readUsers();

  const user = users.find((u) => u.id === id);

  if (!user) {
    res.writeHead(404, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ message: "User not found" }));
  }

  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify(user));
}


function createUser(req, res) {
  let body = "";

  req.on("data", (chunk) => {
    body += chunk;
  });

  req.on("end", () => {
    const users = readUsers();
    const data = JSON.parse(body || "{}");

    if (!data.name || !data.email || !data.age) {
      res.writeHead(400, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ message: "Invalid data" }));
    }

    const emailExists = users.find((u) => u.email === data.email);

    if (emailExists) {
      res.writeHead(409, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ message: "Email already exists" }));
    }

    const newUser = {
      id: crypto.randomUUID(),
      name: data.name,
      email: data.email,
      age: data.age,
    };

    users.push(newUser);

    writeUsers(users);

    res.writeHead(201, { "Content-Type": "application/json" });
    res.end(JSON.stringify(newUser));
  });
}


function updateUser(req, res, id) {
  let body = "";

  req.on("data", (chunk) => {
    body += chunk;
  });

  req.on("end", () => {
    const users = readUsers();

    const index = users.findIndex((u) => u.id === id);

    if (index === -1) {
      res.writeHead(404, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ message: "User not found" }));
    }

    const data = JSON.parse(body || "{}");

    users[index] = { ...users[index], ...data };

    writeUsers(users);

    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(users[index]));
  });
}

function deleteUser(req, res, id) {
  const users = readUsers();

  const filteredUsers = users.filter((u) => u.id !== id);

  if (users.length === filteredUsers.length) {
    res.writeHead(404, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ message: "User not found" }));
  }

  writeUsers(filteredUsers);

  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ message: "User deleted" }));
}

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
};