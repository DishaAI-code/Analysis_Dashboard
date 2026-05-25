const express = require("express");
const axios = require("axios");
const { v4: uuidv4 } = require("uuid");
const { readDB, writeDB } = require("../store/db");

const router = express.Router();

router.get("/agents", (req, res) => {
  const db = readDB();
  res.json({ success: true, data: db.agents });
});

router.post("/agents", async (req, res) => {
  const { name, systemPrompt } = req.body;
  if (!name || !systemPrompt) {
    return res.status(400).json({ error: "name and systemPrompt are required" });
  }

  try {
    console.log("Generating test cases for agent:", name);
    const testCases = await generateTestCases(systemPrompt);
    const agent = {
      id: uuidv4(),
      name,
      systemPrompt,
      testCases,
      createdAt: new Date().toISOString(),
    };
    const db = readDB();
    db.agents.push(agent);
    writeDB(db);
    res.json({ success: true, data: agent });
  } catch (error) {
    console.error("Agent creation error:", error.message);
    res.status(500).json({ error: error.message });
  }
});

router.get("/agents/:id", (req, res) => {
  const db = readDB();
  const agent = db.agents.find((a) => a.id === req.params.id);
  if (!agent) return res.status(404).json({ error: "Agent not found" });
  res.json({ success: true, data: agent });
});

router.delete("/agents/:id", (req, res) => {
  const db = readDB();
  const idx = db.agents.findIndex((a) => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Agent not found" });
  db.agents.splice(idx, 1);
  db.evaluations = db.evaluations.filter((e) => e.agentId !== req.params.id);
  writeDB(db);
  res.json({ success: true });
});

async function generateTestCases(systemPrompt) {
  const response = await axios.post(
    "https://api.openai.com/v1/chat/completions",
    {
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "user",
          content: `Given this AI agent system prompt, generate a comprehensive set of test cases to evaluate whether agent responses in conversations align with the expected behavior.

For each test case return:
- description: short human-readable label of what is being tested
- criterion: a yes/no question that can be evaluated against a conversation transcript

System Prompt:
${systemPrompt}

Reply with a JSON array only (no markdown, no explanation):
[{"description":"...","criterion":"..."},...]

Generate as many test cases as needed to thoroughly cover all behaviors, constraints, tone requirements, and edge cases described in the system prompt.`,
        },
      ],
      max_tokens: 2000,
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
    },
  );

  const content = response.data.choices[0].message.content.trim();
  const cleaned = content.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
  const cases = JSON.parse(cleaned);
  return cases.map((tc) => ({
    id: uuidv4(),
    description: tc.description,
    criterion: tc.criterion,
  }));
}

module.exports = router;
