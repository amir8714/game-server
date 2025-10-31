import express from "express";
import fs from "fs";
import path from "path";
import cors from "cors";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// ✅ Middleware
app.use(cors());
app.use(express.json());

// ✅ Paths to your data files
const dataDir = path.join(__dirname, "data");
const playersPath = path.join(dataDir, "players.json");
const matchesPath = path.join(dataDir, "matches.json");

// Ensure data folder exists
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);

// --- Utility functions ---
const readData = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, "utf-8"));
  } catch {
    return [];
  }
};
const writeData = (file, data) => {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
};

// --- API ROUTES ---

// ✅ Players
app.get("/api/players", (req, res) => res.json(readData(playersPath)));

app.post("/api/players", (req, res) => {
  const players = readData(playersPath);
  players.push(req.body);
  writeData(playersPath, players);
  res.json(req.body);
});

app.put("/api/players/:id", (req, res) => {
  const players = readData(playersPath);
  const updated = players.map((p) =>
    p.id === Number(req.params.id) ? { ...p, ...req.body } : p
  );
  writeData(playersPath, updated);
  res.json({ message: "Player updated" });
});

app.post("/api/players/bulk", (req, res) => {
  writeData(playersPath, req.body);
  res.json({ message: "Players saved" });
});

// ✅ Matches
app.get("/api/matches", (req, res) => res.json(readData(matchesPath)));

app.post("/api/matches/bulk", (req, res) => {
  writeData(matchesPath, req.body);
  res.json({ message: "Matches saved" });
});

app.put("/api/matches/:id", (req, res) => {
  const matches = readData(matchesPath);
  const updated = matches.map((m) =>
    m.id === Number(req.params.id)
      ? { ...m, status: req.body.status || m.status }
      : m
  );
  writeData(matchesPath, updated);
  res.json({ message: "Match updated" });
});

// ✅ Serve React build (fix for “Cannot GET /”)
const clientBuildPath = path.resolve(__dirname, "../dist");
app.use(express.static(clientBuildPath));

// Fallback to index.html for React Router
app.get("*", (req, res) => {
  res.sendFile(path.join(clientBuildPath, "index.html"));
});

// ✅ Start server
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
