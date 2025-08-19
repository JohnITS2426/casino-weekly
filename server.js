const express = require("express");
const fs = require("fs");
const path = require("path");
const app = express();
const PORT = 3000;

app.use(express.static("public"));
app.use(express.json());

const dataPath = path.join(__dirname, "data", "users.json");

function readUsers() {
  return JSON.parse(fs.readFileSync(dataPath));
}

function writeUsers(users) {
  fs.writeFileSync(dataPath, JSON.stringify(users, null, 2));
}

app.post("/login", (req, res) => {
  const { username, password } = req.body;
  const users = readUsers();

  if (users[username] && users[username].password === password) {
    res.json({ success: true, balance: users[username].balance });
  } else {
    res.json({ success: false, message: "Credenziali non valide" });
  }
});

app.post("/update-balance", (req, res) => {
  const { username, amount } = req.body;
  const users = readUsers();

  if (users[username]) {
    users[username].balance += amount;
    writeUsers(users);
    res.json({ success: true });
  } else {
    res.json({ success: false });
  }
});

app.get("/leaderboard", (req, res) => {
  const users = readUsers();
  const leaderboard = Object.entries(users)
    .map(([username, data]) => ({ username, balance: data.balance }))
    .sort((a, b) => b.balance - a.balance);
  res.json(leaderboard);
});

app.post("/reset", (req, res) => {
  const users = readUsers();
  for (let user in users) {
    users[user].balance = 100;
  }
  writeUsers(users);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`✅ Casino Weekly in esecuzione su http://localhost:${PORT}`);
});