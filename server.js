const express = require("express");
const path = require("path");
const { MongoClient } = require("mongodb");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 3000);
const mongoUri = process.env.MONGODB_URI;
const dbName = process.env.DB_NAME || "cliniq";

if (!mongoUri) {
  console.error("Missing MONGODB_URI in .env");
  process.exit(1);
}

app.use(express.json());
app.use(express.static(__dirname));

let db;

app.use((req, res, next) => {
  req.db = db;
  next();
});

/* AUTH MIDDLEWARE */
function requireAuth(req, res, next) {
  const auth = req.headers.authorization || "";
  if (auth !== "Bearer cliniq-demo-token" && auth !== "Bearer cliniq-patient-token") {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

/* ROUTES */
const authRoutes = require("./routes/authRoutes");
const apiRoutes = require("./routes/apiRoutes");

app.use("/api", authRoutes);
app.use("/api", (req, res, next) => requireAuth(req, res, next), apiRoutes);

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

async function boot() {
  const client = new MongoClient(mongoUri);
  await client.connect();
  db = client.db(dbName);

  app.listen(port, () => {
    console.log(`ClinIQ running on http://localhost:${port}`);
  });
}

boot().catch((err) => {
  console.error("Startup failed", err);
  process.exit(1);
});