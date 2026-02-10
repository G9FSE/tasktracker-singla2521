const express = require("express");
const fs = require("fs");
const path = require("path");
const { v4: uuidv4 } = require("uuid");

const app = express();
app.use(express.json());

// 🔥 serve frontend
app.use(express.static(path.join(__dirname, "../frontend")));

const DATA_FILE = path.join(__dirname, "data", "tasks.json");

function readTasks() {
  if (!fs.existsSync(DATA_FILE)) return [];
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
}

function writeTasks(tasks) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2));
}

app.post("/api/tasks", (req, res) => {
  const tasks = readTasks();
  const task = {
    id: uuidv4(),
    title: req.body.title,
    status: "in-progress"
  };
  tasks.push(task);
  writeTasks(tasks);
  res.json(task);
});

app.get("/api/tasks", (req, res) => {
  res.json(readTasks());
});

app.put("/api/tasks/:id", (req, res) => {
  const tasks = readTasks();
  const task = tasks.find(t => t.id === req.params.id);
  if (!task) return res.status(404).json({ message: "Not found" });
  task.status = req.body.status;
  writeTasks(tasks);
  res.json(task);
});

app.delete("/api/tasks/:id", (req, res) => {
  writeTasks(readTasks().filter(t => t.id !== req.params.id));
  res.json({ message: "Deleted" });
});

// 🔥 frontend entry
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

app.listen(3000, () => {
  console.log("Server running → http://localhost:3000");
});