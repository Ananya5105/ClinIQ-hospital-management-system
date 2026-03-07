const express = require("express");
const path = require("path");
const { MongoClient } = require("mongodb");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 3000);
const mongoUri = process.env.MONGODB_URI;
const dbName = process.env.DB_NAME || "cliniq";
const demoUser = process.env.DEMO_USERNAME || "doctor";
const demoPass = process.env.DEMO_PASSWORD || "1234";

if (!mongoUri) {
  console.error("Missing MONGODB_URI in .env");
  process.exit(1);
}

app.use(express.json());
app.use(express.static(__dirname));

let db;

function requireAuth(req, res, next) {
  const auth = req.headers.authorization || "";
  if (auth !== "Bearer cliniq-demo-token") {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

function toList(collection) {
  return async (_req, res) => {
    const docs = await db.collection(collection).find({}).sort({ createdAt: -1 }).toArray();
    res.json(docs);
  };
}

function toCreate(collection, requiredFields = []) {
  return async (req, res) => {
    for (const field of requiredFields) {
      if (!req.body[field]) {
        return res.status(400).json({ error: `${field} is required` });
      }
    }

    const payload = {
      ...req.body,
      createdAt: new Date()
    };

    await db.collection(collection).insertOne(payload);
    res.json({ ok: true, data: payload });
  };
}

app.post("/api/login", async (req, res) => {
  const { username, password } = req.body || {};

  if (username === demoUser && password === demoPass) {
    return res.json({ token: "cliniq-demo-token" });
  }

  return res.status(401).json({ error: "Invalid credentials" });
});

app.get("/api/basic-medical", requireAuth, async (_req, res) => {
  const doc = await db.collection("basic_medical").findOne({ patientId: "default" });
  res.json(doc || { patientId: "default", blood: "", allergies: "", conditions: "" });
});

app.post("/api/basic-medical", requireAuth, async (req, res) => {
  const payload = {
    patientId: "default",
    blood: req.body.blood || "",
    allergies: req.body.allergies || "",
    conditions: req.body.conditions || "",
    updatedAt: new Date()
  };

  await db
    .collection("basic_medical")
    .updateOne({ patientId: "default" }, { $set: payload }, { upsert: true });

  res.json({ ok: true, data: payload });
});

app.get("/api/patient-profile/latest", requireAuth, async (_req, res) => {
  const doc = await db.collection("patient_profiles").find({}).sort({ createdAt: -1 }).limit(1).next();
  res.json(doc || null);
});

app.post("/api/patient-profile", requireAuth, toCreate("patient_profiles", ["name"]));

app.get("/api/clinical-visits", requireAuth, toList("clinical_visits"));
app.post("/api/clinical-visits", requireAuth, toCreate("clinical_visits", ["date", "diagnosis"]));

app.get("/api/appointments", requireAuth, toList("appointments"));
app.post("/api/appointments", requireAuth, toCreate("appointments", ["name", "type"]));

app.get("/api/doctors", requireAuth, toList("doctors"));
app.post("/api/doctors", requireAuth, toCreate("doctors", ["name", "speciality", "availability"]));

app.get("/api/nursing-staff", requireAuth, toList("nursing_staff"));
app.post("/api/nursing-staff", requireAuth, toCreate("nursing_staff", ["name", "shift", "status"]));

app.get("/api/lab-technicians", requireAuth, toList("lab_technicians"));
app.post("/api/lab-technicians", requireAuth, toCreate("lab_technicians", ["name", "shift", "availability"]));

app.get("/api/lab-tests", requireAuth, toList("lab_tests"));
app.post("/api/lab-tests", requireAuth, toCreate("lab_tests", ["patient", "test", "status"]));

app.get("/api/operations", requireAuth, toList("operations"));
app.post("/api/operations", requireAuth, toCreate("operations", ["patient", "procedure", "status", "doctor", "nurse"]));

app.get("/api/reports", requireAuth, toList("reports"));
app.post("/api/reports", requireAuth, toCreate("reports", ["patient", "report", "date"]));

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

async function boot() {
  const client = new MongoClient(mongoUri);
  await client.connect();
  db = client.db(dbName);

  app.listen(port, () => {
    console.log(`ClinIQ HMS running on http://localhost:${port}`);
  });
}

boot().catch((error) => {
  console.error("Startup failed", error);
  process.exit(1);
});
