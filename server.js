const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

// Use absolute path for profiles.json
const DATA_FILE = path.join(__dirname, "profiles.json");

// --- Middleware ---
app.use(express.json());
app.use(express.static("."));
app.use(express.static("public"));

// --- Utility: Load profiles safely ---
function loadProfiles() {
  try {
    const rawData = fs.readFileSync(DATA_FILE, "utf8");
    const data = JSON.parse(rawData);
    if (!data.profiles || !Array.isArray(data.profiles)) {
      return { profiles: [] };
    }
    return data;
  } catch (err) {
    console.error("⚠️ Failed to read profiles.json, resetting:", err.message);
    return { profiles: [] };
  }
}

// --- Utility: Save profiles safely ---
function saveProfiles(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    console.log(`✅ profiles.json updated successfully. Total profiles: ${data.profiles.length}`);
  } catch (err) {
    console.error("❌ Failed to save profiles.json:", err);
  }
}

// --- GET all profiles ---
app.get("/profiles", (req, res) => {
  const data = loadProfiles();
  res.json(data);
});

// --- POST a new profile ---
app.post("/profiles", (req, res) => {
  const data = loadProfiles();
  const profile = req.body;

  // Validate profile input
  if (!profile || typeof profile !== "object" || Object.keys(profile).length === 0) {
    return res.status(400).json({ error: "Invalid profile data." });
  }

  data.profiles.push(profile);
  saveProfiles(data);

  res.json({ message: "✅ Profile added successfully!", profile });
});

// --- Start server ---
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
