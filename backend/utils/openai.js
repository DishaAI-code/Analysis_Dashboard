const axios = require("axios");
const fs = require("fs");
const FormData = require("form-data");

async function transcribeAudio(filePath) {
  try {
    const formData = new FormData();
    formData.append("file", fs.createReadStream(filePath));
    formData.append("model", "whisper-1");

    console.log("I am here");

    const response = await axios.post(
      "https://api.openai.com/v1/audio/transcriptions",
      formData,
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          ...formData.getHeaders(),
        },
      },
    );

    console.log(response);

    return response.data.text;
  } catch (error) {
    console.error("Transcription error:", error.message);
    throw new Error("Failed to transcribe audio");
  }
}

async function structureTranscriptWithSpeakers(transcript) {
  try {
    const response = await axios.post(
      "https://api.openai.com/v1/chat/completions",
      {
        model: "gpt-3.5-turbo",
        messages: [
          {
            role: "user",
            content: `Please format the following conversation by identifying different speakers and labeling them as "Speaker 1:", "Speaker 2:", etc. on new lines before each speaker's turn. Preserve the exact words spoken. Format it exactly like this example:

Speaker 1: [their text]
Speaker 2: [their text]
Speaker 1: [their text]

Conversation to format:
${transcript}`,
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

    return response.data.choices[0].message.content;
  } catch (error) {
    console.error("Transcript structuring error:", error.message);
    return transcript;
  }
}

function parseTranscriptToChat(transcript) {
  let messages = [];

  const lines = transcript.split("\n").filter((line) => line.trim());

  for (const line of lines) {
    const speakerMatch = line.match(
      /^(Speaker\s+\d+|Speaker\s*\d+|[^:]+?):\s*(.+)$/i,
    );

    if (speakerMatch) {
      const speaker = speakerMatch[1].trim();
      const text = speakerMatch[2].trim();
      if (text) messages.push({ speaker, text });
    }
  }

  if (messages.length === 0) {
    messages = [{ speaker: "Transcript", text: transcript.trim() }];
  }

  return messages;
}

module.exports = {
  transcribeAudio,
  structureTranscriptWithSpeakers,
  parseTranscriptToChat,
};
