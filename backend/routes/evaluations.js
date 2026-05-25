const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const axios = require("axios");
const { v4: uuidv4 } = require("uuid");
const { readDB, writeDB } = require("../store/db");
const {
  transcribeAudio,
  structureTranscriptWithSpeakers,
  parseTranscriptToChat,
} = require("../utils/openai");

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) =>
    cb(null, path.join(__dirname, "../uploads/")),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

router.get("/agents/:agentId/evaluations", (req, res) => {
  const db = readDB();
  const evals = db.evaluations
    .filter((e) => e.agentId === req.params.agentId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ success: true, data: evals });
});

router.get("/agents/:agentId/evaluations/:evalId", (req, res) => {
  const db = readDB();
  const ev = db.evaluations.find(
    (e) => e.id === req.params.evalId && e.agentId === req.params.agentId,
  );
  if (!ev) return res.status(404).json({ error: "Evaluation not found" });
  res.json({ success: true, data: ev });
});

router.post(
  "/agents/:agentId/evaluate",
  upload.single("file"),
  async (req, res) => {
    const db = readDB();
    const agent = db.agents.find((a) => a.id === req.params.agentId);
    if (!agent) return res.status(404).json({ error: "Agent not found" });
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const filePath = req.file.path;
    try {
      console.log("Transcribing audio for evaluation...");
      const transcript = await transcribeAudio(filePath);

      console.log("Structuring transcript...");
      const structured = await structureTranscriptWithSpeakers(transcript);
      const chatMessages = parseTranscriptToChat(structured);

      console.log(`Evaluating ${agent.testCases.length} test cases...`);
      const results = await Promise.all(
        agent.testCases.map((tc) => evaluateTestCase(tc, transcript)),
      );

      fs.unlinkSync(filePath);

      const evaluation = {
        id: uuidv4(),
        agentId: agent.id,
        agentName: agent.name,
        recordingName: req.file.originalname,
        transcript,
        chatMessages,
        results,
        createdAt: new Date().toISOString(),
      };

      db.evaluations.push(evaluation);
      writeDB(db);

      res.json({ success: true, data: evaluation });
    } catch (error) {
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      console.error("Evaluation error:", error.message);
      res.status(500).json({ error: error.message });
    }
  },
);

async function evaluateTestCase(testCase, transcript) {
  try {
    const response = await axios.post(
      "https://api.openai.com/v1/chat/completions",
      {
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "user",
            content: `Evaluate the following criterion against the conversation transcript.

Criterion: ${testCase.criterion}

Transcript:
${transcript}

Reply with JSON only (no markdown): {"passed": true or false, "reason": "brief explanation"}`,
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

    const content = response.data.choices[0].message.content.trim();
    const cleaned = content
      .replace(/^```(?:json)?\n?/, "")
      .replace(/\n?```$/, "");
    const parsed = JSON.parse(cleaned);

    return {
      testCaseId: testCase.id,
      description: testCase.description,
      criterion: testCase.criterion,
      passed: Boolean(parsed.passed),
      reason: parsed.reason || "",
    };
  } catch (err) {
    return {
      testCaseId: testCase.id,
      description: testCase.description,
      criterion: testCase.criterion,
      passed: false,
      reason: "Evaluation failed: " + err.message,
    };
  }
}

module.exports = router;
