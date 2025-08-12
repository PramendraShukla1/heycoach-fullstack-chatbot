require("dotenv").config();
const cors = require("cors");
const express = require("express");
const mongoose = require("mongoose");
const QueryModel = require("./model/Query");

const app = express();

app.use(
  cors({
    origin: ["http://localhost:5173"],
    credentials: true,
  })
);

app.use(express.json());

mongoose
  .connect(process.env.MONGODB_URL)
  .then(() => console.log("Connected To Database!"))
  .catch((err) => {
    console.log("MongoDB Connection Error", err);
  });

const port = process.env.PORT;

app.listen(port, () => console.log(`Server Started on Port ${port}`));

app.get("/api/health", (req, res) => res.json({ ok: true }));

const GEMINI_MODEL = "gemini-2.5-flash";
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

async function callGemini(prompt) {
  const payload = {
    contents: [
      {
        parts: [{ text: prompt }],
      },
    ],
  };

  const resp = await fetch(GEMINI_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": process.env.GOOGLE_GEMINI_API,
    },
    body: JSON.stringify(payload),
  });
  if (!resp.ok) {
    const txt = await resp.text();
    throw new Error(`Gemini API error ${resp.status}: ${txt}`);
  }
  const data = await resp.json();

  const text =
    data?.candidates?.[0]?.content?.parts?.[0]?.text ??
    data?.candidates?.[0]?.text ??
    null;

  if (!text) {
    throw new Error(
      "Unexpected Gemini response shape: " + JSON.stringify(data)
    );
  }
  return text;
}

app.post("/api/query", async (req, res) => {
  try {
    const { fullName, query } = req.body;

    if (!fullName || typeof fullName !== "string") {
      return res.status(400).json({ error: "Fullname is required!" });
    }

    if (!query || typeof query !== "string") {
      return res.status(400).json({ error: "Query is required!" });
    }

    const generated = await callGemini(query);

    const saved = await QueryModel.create({
      fullName,
      query,
      response: generated,
    });

    return res.json({
      id: saved._id,
      fullName,
      query,
      response: generated,
    });
  } catch (error) {
    console.log("Error in /api/query", error);
    return res
      .status(500)
      .json({ error: error.message || "Internal Server Error" });
  }
});
