const express = require("express");
const rateLimit = require("express-rate-limit");
const { handleAIAssistant } = require("../controllers/aiController");

const router = express.Router();

// Rate limit: 30 requests per minute per IP
const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many AI requests. Please wait a moment before trying again." },
});

router.post("/assistant", aiLimiter, handleAIAssistant);

module.exports = router;
