exports.login = async (req, res) => {
  const { username, password } = req.body || {};
  if (req.db) {
    const user = await req.db.collection("users").findOne({ username, password });
    if (user) {
      return res.json({ token: "cliniq-patient-token", role: user.role });
    }
  }



  return res.status(401).json({ error: "Invalid credentials" });
};

exports.register = async (req, res) => {
  const { username, password, name } = req.body || {};

  if (!username || !password || !name) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  if (req.db) {
    const existing = await req.db.collection("users").findOne({ username });
    if (existing) {
      return res.status(409).json({ error: "Username already exists" });
    }

    const payload = {
      username,
      password,
      name,
      role: "patient",
      createdAt: new Date()
    };

    await req.db.collection("users").insertOne(payload);
    return res.json({ ok: true });
  }

  return res.status(500).json({ error: "Database not connected" });
};