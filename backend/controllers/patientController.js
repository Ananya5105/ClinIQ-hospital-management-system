exports.getBasicMedical = async (req, res) => {
  const doc = await req.db.collection("basic_medical").findOne({ patientId: "default" });

  res.json(doc || {
    patientId: "default",
    blood: "",
    allergies: "",
    conditions: ""
  });
};

exports.saveBasicMedical = async (req, res) => {
  const payload = {
    patientId: "default",
    blood: req.body.blood || "",
    allergies: req.body.allergies || "",
    conditions: req.body.conditions || "",
    updatedAt: new Date()
  };

  await req.db.collection("basic_medical").insertOne(payload);

  res.json({ ok: true, data: payload });
};