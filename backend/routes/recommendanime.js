const express = require("express");
const router = express.Router();
const { spawn } = require("child_process");
const Anime = require("../models/Anime");

router.get("/", async (req, res) => {
  try {
    const title = (req.query.title || "").trim();
    if (!title) {
      return res.status(400).json({ error: "Please provide an anime title (query param: title)." });
    }
    const path = require("path");
    // recommender.py lives in the same routes folder
    const scriptPath = path.join(__dirname, "recommender.py");
    const python = spawn("python", [scriptPath, title], {
      shell: false,
      windowsHide: true,
    });
    let data = "";
    python.stdout.on("data", (chunk) => {
      data += chunk.toString();
    });
    python.stderr.on("data", (err) => {
      console.error("Python stderr:", err.toString());
    });

    python.on("close", (code) => {
      try {
        const trimmed = data.trim();
        if (!trimmed) {
          return res
            .status(500)
            .json({ error: "No response from recommender. Check server logs and Python environment." });
        }
        const result = JSON.parse(trimmed);
        if (result && result.error) {
          return res.status(404).json(result);
        }
        res.json(Array.isArray(result) ? result : []);
      } catch (error) {
        console.error("JSON parse error:", error.message);
        console.error("Raw data received:", data);
        res.status(500).json({ error: "Invalid response from recommender" });
      }
    });

    python.on("error", (err) => {
      console.error("Failed to spawn Python process:", err);
      res.status(500).json({ error: "Failed to run recommender (is Python installed?)." });
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
