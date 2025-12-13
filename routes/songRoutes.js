const express = require("express");
const router = express.Router();
const Song = require("../model/song");
const fs = require("fs");
const path = require("path");
const upload = require("../upload");
const { authMiddleware } = require("../middleware/authMiddleware");

// =========================================================
// CRITICAL FIX: The specific route '/songs/stream/:id' MUST 
// be placed BEFORE the generic route '/songs/:id'.
// =========================================================
router.get("/songs/stream/:id", authMiddleware, async (req, res) => {
  try {
    const songId = req.params.id;
    const song = await Song.findById(songId);

    if (!song) {
      // 404 if the song ID doesn't exist in the database
      return res.status(404).json({ message: "Song not found" }); 
    }

    // Extract file name from audioUrl (e.g., 'uploads/songs/my-song.mp3' -> 'my-song.mp3')
    const filename = song.audioUrl.split("/").pop();
    
    // Construct the absolute path: routes/../uploads/songs/filename -> /uploads/songs/filename
    const filePath = path.join(__dirname, "../uploads/songs", filename);
    
    // 💡 DEBUGGING: Check the path the server is trying to open
    console.log(`Attempting to stream file: ${filename}`);
    console.log(`Full path: ${filePath}`);

    if (!fs.existsSync(filePath)) {
      // 404 if the file is not physically present on the disk
      console.error(`Audio file not found at: ${filePath}`);
      return res.status(404).json({ message: "Audio file not found" });
    }

    const stat = fs.statSync(filePath);
    const fileSize = stat.size;
    const range = req.headers.range;

    if (range) {
      const parts = range.replace(/bytes=/, "").split("-");
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

      const chunkSize = end - start + 1;
      const file = fs.createReadStream(filePath, { start, end });

      const head = {
        "Content-Range": `bytes ${start}-${end}/${fileSize}`,
        "Accept-Ranges": "bytes",
        "Content-Length": chunkSize,
        "Content-Type": "audio/mpeg",
      };

      res.writeHead(206, head);
      file.pipe(res);
    } else {
      const head = {
        "Content-Length": fileSize,
        "Content-Type": "audio/mpeg",
      };
      res.writeHead(200, head);
      fs.createReadStream(filePath).pipe(res);
    }
  } catch (error) {
    console.error("Stream error:", error);
    if (error.name === 'CastError') {
        return res.status(400).json({ message: "Invalid song ID format" });
    }
    res.status(500).json({ message: "Internal server error" });
  }
});


router.get("/songs", authMiddleware, async (req, res) => {
  try {
    const songs = await Song.find();
    console.log("all songs fetched");

    res.status(200).json({
      message: "all songs fetched Successfully",
      count: songs.length,
      songs,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.get("/songs/search", authMiddleware, async (req, res) => {
  try {
    const { query } = req.query;
    if (!query || query.trim() === "") {
      return res.status(400).json({ message: "Please provide a search query" });
    }
    const songs = await Song.find({
      $or: [
        { title: { $regex: query, $options: "i" } },
        { artist: { $regex: query, $options: "i" } },
        { album: { $regex: query, $options: "i" } },
      ],
    });

    if (songs.length === 0) {
      return res
        .status(404)
        .json({ message: "No songs found matching your query" });
    }
    res.status(200).json({
      message: "Songs fetched successfully",
      count: songs.length,
      songs,
    });
  } catch (error) {
    console.error("Search error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

router.get("/songs/:id", authMiddleware, async (req, res) => {
  try {
    const songId = req.params.id;
    if (!songId || songId.length !== 24) {
      return res.status(400).json({ message: "Invalid song ID format" });
    }
    const song = await Song.findById(songId);
    
    if (!song) {
      return res.status(404).json({ message: "Song not found" });
    }
    res.status(200).json({ message: "song fetched Successfully", song });
  } catch (error) {
    console.log(error);
    if (error.name === 'CastError') {
        return res.status(400).json({ message: "Invalid song ID format" });
    }
    res.status(500).json({ message: "Internal server error" });
  }
});


module.exports = router;