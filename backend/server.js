const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// ROOT route
app.get("/", (req, res) => {
  res.send("Backend mandeha tsara 🚀");
});

// API route (ity no tsy ampy taloha)
app.get("/api/message", (req, res) => {
  res.json({ message: "Hello avy amin backend 🚀" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});