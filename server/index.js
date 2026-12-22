const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const axios = require("axios");
require("dotenv").config();

const aiRoutes = require("./routes/aiRoutes");

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

// AI routes
app.use("/api/ai", aiRoutes);

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

const rooms = {};

const COLORS = [
  "#3B82F6", "#10B981", "#F59E0B", "#EF4444",
  "#8B5CF6", "#EC4899", "#06B6D4", "#84CC16",
  "#F97316", "#6366F1",
];

const JDOODLE_URL = "https://api.jdoodle.com/v1/execute";

const JDOODLE_LANGUAGES = {
  javascript: "nodejs",
  python: "python3",
  cpp: "cpp17",
  c: "c",
  java: "java",
  go: "go",
  rust: "rust",
  typescript: "typescript",
};

const DEFAULT_ROOM_CODE = `// Real-Time Collaborative Editor\n// Select a language and start typing\n\nfunction main() {\n  console.log("Hello, Collaborative Coding!");\n}\n\nmain();\n`;
const MAX_SAVED_ROOM_CODE_LENGTH = 1_000_000;

app.post("/api/execute", async (req, res) => {
  const { code, language, stdin = "" } = req.body;
  const jdoodleLanguage = JDOODLE_LANGUAGES[language];

  if (!jdoodleLanguage) {
    return res.json({
      stdout: "",
      stderr: `Language '${language}' is not supported.`,
      compile_output: "",
      status: "Unsupported Language",
    });
  }

  if (!process.env.JDOODLE_CLIENT_ID || !process.env.JDOODLE_CLIENT_SECRET) {
    return res.json({
      stdout: "",
      stderr: "JDoodle is not configured. Add JDOODLE_CLIENT_ID and JDOODLE_CLIENT_SECRET to server/.env.",
      compile_output: "",
      status: "Execution Error",
    });
  }

  if (typeof code !== "string") {
    return res.json({ stdout: "", stderr: "Code must be provided as text.", compile_output: "", status: "Execution Error" });
  }

  try {
    const { data } = await axios.post(
      JDOODLE_URL,
      {
        clientId: process.env.JDOODLE_CLIENT_ID,
        clientSecret: process.env.JDOODLE_CLIENT_SECRET,
        script: code,
        stdin: typeof stdin === "string" ? stdin : "",
        language: jdoodleLanguage,
        versionIndex: "0",
      },
      { headers: { "Content-Type": "application/json" }, timeout: 30000 }
    );

    const output = data.output || "";
    const compileFailure = /(^|\n)(?:\s*(?:\w+\.\w+:\d+:\d*:)?\s*(?:fatal error:|error:|syntaxerror:|indentationerror:|compilation failed)|.*\b(?:syntaxerror|compilation error|cannot find symbol|undefined reference)\b)/i.test(output);
    const runtimeFailure = /traceback \(most recent call last\)|\b(?:referenceerror|typeerror|rangeerror|segmentation fault|panic: runtime error)\b/i.test(output);
    const failed = data.statusCode !== 200 || compileFailure || runtimeFailure;
    res.json({
      stdout: failed ? "" : output,
      stderr: runtimeFailure || (failed && !compileFailure) ? output || `JDoodle returned status ${data.statusCode}.` : "",
      compile_output: compileFailure ? output : "",
      status: compileFailure ? "Compilation Error" : runtimeFailure ? "Runtime Error" : failed ? "Execution Error" : "Completed",
      time: data.cpuTime ? `${data.cpuTime}s` : null,
      memory: data.memory ? `${(Number(data.memory) / 1024).toFixed(1)} MB` : null,
    });
  } catch (err) {
    console.error("JDoodle Error:", {
      url: err.config?.url,
      status: err.response?.status,
      data: err.response?.data,
    });
    res.json({
      stdout: "",
      stderr: err.response?.data?.message || err.response?.data?.error || err.message || "Execution service unavailable.",
      compile_output: "",
      status: "Execution Error",
    });
  }
});

app.get("/api/room/:roomId", (req, res) => {
  const room = rooms[req.params.roomId];
  if (!room) return res.status(404).json({ error: "Room not found" });
  res.json({ code: room.code, language: room.language });
});

io.on("connection", (socket) => {
  socket.on("join-room", ({ roomId, username, savedState }) => {
    socket.join(roomId);

    if (!rooms[roomId]) {
      const hasValidSavedState =
        typeof savedState?.code === "string" &&
        savedState.code.length <= MAX_SAVED_ROOM_CODE_LENGTH &&
        Object.prototype.hasOwnProperty.call(JDOODLE_LANGUAGES, savedState.language);

      rooms[roomId] = {
        code: hasValidSavedState ? savedState.code : DEFAULT_ROOM_CODE,
        language: hasValidSavedState ? savedState.language : "javascript",
        users: {},
      };
    }

    const color = COLORS[Object.keys(rooms[roomId].users).length % COLORS.length];
    rooms[roomId].users[socket.id] = { username, color };

    socket.emit("room-state", {
      code: rooms[roomId].code,
      language: rooms[roomId].language,
      users: rooms[roomId].users,
    });

    socket.to(roomId).emit("user-joined", {
      socketId: socket.id,
      username,
      color,
      users: rooms[roomId].users,
    });

    socket.data.roomId = roomId;
    socket.data.username = username;
  });

  socket.on("code-delta", ({ roomId, changes, fullCode }) => {
    if (rooms[roomId] && fullCode !== undefined) {
      rooms[roomId].code = fullCode;
    }
    socket.to(roomId).emit("code-delta-update", {
      socketId: socket.id,
      changes,
      fullCode,
    });
  });

  socket.on("code-change", ({ roomId, code }) => {
    if (rooms[roomId]) rooms[roomId].code = code;
    socket.to(roomId).emit("code-update", { code });
  });

  socket.on("language-change", ({ roomId, language }) => {
    if (rooms[roomId]) rooms[roomId].language = language;
    socket.to(roomId).emit("language-update", { language });
  });

  socket.on("cursor-move", ({ roomId, position, selection }) => {
    socket.to(roomId).emit("cursor-update", {
      socketId: socket.id,
      username: socket.data.username,
      color: rooms[roomId]?.users[socket.id]?.color || "#3B82F6",
      position,
      selection,
    });
  });

  socket.on("disconnect", () => {
    const { roomId, username } = socket.data || {};
    if (roomId && rooms[roomId]) {
      delete rooms[roomId].users[socket.id];
      io.to(roomId).emit("user-left", {
        socketId: socket.id,
        username,
        users: rooms[roomId].users,
      });

      if (Object.keys(rooms[roomId].users).length === 0) {
        delete rooms[roomId];
      }
    }
  });
});

const PORT = process.env.PORT || 5001;
server.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
