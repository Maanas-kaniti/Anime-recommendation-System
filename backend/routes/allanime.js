const express = require("express");
const router = express.Router();
const Anime = require("../models/Anime");

// GET /api/animes?page=1&limit=24 → { animes, total } (paginated)
// GET /api/animes/titles → [ "title1", ... ] for search datalist
// GET /api/animes/filters → { ratings, genres, types, subdub } for filter dropdowns
router.get("/titles", async (req, res) => {
  try {
    const titles = await Anime.distinct("title");
    res.json(titles);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error while fetching titles." });
  }
});

router.get("/filters", async (req, res) => {
  try {
    const [ratings, typeOnly, types, genreDocs] = await Promise.all([
      Anime.distinct("rating").then((r) => r.filter(Boolean).sort()),
      Anime.distinct("type_only").then((t) => t.filter(Boolean).sort()),
      Anime.distinct("type").then((t) => t.filter(Boolean).sort()),
      Anime.aggregate([
        { $unwind: "$genres" },
        { $group: { _id: "$genres" } },
        { $sort: { _id: 1 } },
      ]),
    ]);
    const genres = genreDocs.map((g) => g._id).filter(Boolean);
    res.json({ ratings, genres, types, subdub: typeOnly });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error while fetching filters." });
  }
});

router.get("/", async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 24));
    const skip = (page - 1) * limit;
    const rating = (req.query.rating || "").trim();
    const genre = (req.query.genre || "").trim();
    const type = (req.query.type || "").trim();
    const subdub = (req.query.subdub || "").trim();

    const filter = {};
    if (rating) filter.rating = rating;
    if (genre) filter.genres = genre;
    if (type) filter.type = type;
    if (subdub) filter.type_only = subdub;

    const [animes, total] = await Promise.all([
      Anime.find(filter).sort({ title: 1 }).skip(skip).limit(limit).lean(),
      Anime.countDocuments(filter),
    ]);

    res.json({ animes, total });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error while fetching all animes." });
  }
});

module.exports = router;
