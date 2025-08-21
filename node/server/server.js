const express = require("express");
const cors = require("cors");
require("dotenv").config();
const https = require("https");
const fetch = (...args) => import("node-fetch").then(({ default: fetch }) => fetch(...args));

const app = express();
app.use(cors());
app.use(express.json());

const agent = new https.Agent({ rejectUnauthorized: false });

app.post("/chat", async (req, res) => {
  const userMessage = req.body.message;

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openai/gpt-3.5-turbo",
        messages: [
          { role: "system", content: "You are a helpful assistant." },
          { role: "user", content: userMessage },
        ],
      }),
      agent,
    });

    const data = await response.json();

    if (response.ok) {
      const reply = data.choices[0].message.content;
      res.json({ reply });
    } else {
      console.error("OpenRouter API Error:", data);
      res.status(500).json({ reply: "Error: " + (data.error?.message || "Unknown error") });
    }
  } catch (error) {
    console.error("Fetch Error:", error);
    res.status(500).json({ reply: "Server error: " + error.message });
  }
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
