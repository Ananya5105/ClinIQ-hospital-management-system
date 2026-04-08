exports.list = (collection) => async (req, res) => {
  const docs = await req.db.collection(collection)
    .find({})
    .sort({ createdAt: -1 })
    .toArray();

  res.json(docs);
};

exports.create = (collection, requiredFields = []) => async (req, res) => {

  for (const field of requiredFields) {
    if (!req.body[field]) {
      return res.status(400).json({ error: `${field} is required` });
    }
  }

  const payload = {
    ...req.body,
    createdAt: new Date()
  };

  await req.db.collection(collection).insertOne(payload);

  res.json({ ok: true, data: payload });
};