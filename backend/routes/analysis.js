const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const axios = require("axios");
const FormData = require("form-data");
const {
  transcribeAudio,
  structureTranscriptWithSpeakers,
  parseTranscriptToChat,
} = require("../utils/openai");

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../uploads/"));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

async function generateSummary(transcript) {
  try {
    const response = await axios.post(
      "https://api.openai.com/v1/chat/completions",
      {
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "user",
            content: `Please provide a concise summary (3-5 sentences) of the following conversation:\n\n${transcript}`,
          },
        ],
        max_tokens: 200,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
      },
    );

    return response.data.choices[0].message.content;
  } catch (error) {
    console.error("Summary generation error:", error.message);
    throw new Error("Failed to generate summary");
  }
}

async function analyzeIntentSentiment(transcript) {
  try {
    const prompt = `Analyze the overall intent and sentiment of the following conversation. Return a JSON object with keys: intent (short phrase), sentiment (one of positive, neutral, negative), confidence (0-1 number), and reason (one or two sentences explaining). Conversation:\n\n${transcript}`;

    const response = await axios.post(
      "https://api.openai.com/v1/chat/completions",
      {
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 200,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
      },
    );

    const content = response.data.choices[0].message.content.trim();

    try {
      return JSON.parse(content);
    } catch (e) {
      return {
        intent: "unknown",
        sentiment: "neutral",
        confidence: 0.5,
        reason: content,
      };
    }
  } catch (error) {
    console.error("Analysis error:", error.message);
    return {
      intent: "unknown",
      sentiment: "neutral",
      confidence: 0,
      reason: "Analysis failed",
    };
  }
}

router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const filePath = req.file.path;

    console.log("Transcribing audio...");
    const transcript = await transcribeAudio(filePath);

    console.log("Structuring transcript with speakers...");
    const structuredTranscript =
      await structureTranscriptWithSpeakers(transcript);

    console.log("Parsing transcript...");
    const chatMessages = parseTranscriptToChat(structuredTranscript);

    console.log("Generating summary...");
    const summary = await generateSummary(transcript);

    console.log("Analyzing intent and sentiment...");
    const analysis = await analyzeIntentSentiment(transcript);

    fs.unlinkSync(filePath);

    res.json({
      success: true,
      data: {
        fileName: req.file.originalname,
        transcript,
        chatMessages,
        summary,
        analysis,
      },
    });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
