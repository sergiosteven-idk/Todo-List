const express = require("express");
const router = express.Router();
const Task = require("../models/Task");
const auth = require("../middleware/auth");

// 📌 Listar tareas
router.get("/", auth, async (req, res) => {
  const filters = {};
  if (req.query.status) filters.status = req.query.status;
  if (req.query.priority) filters.priority = req.query.priority;

  const tasks = await Task.find({ user: req.user.id, ...filters });
  res.render("tasks", { tasks });
});

// 📌 Formulario nueva tarea
router.get("/new", auth, (req, res) => {
  res.render("form-task", { task: null });
});

// 📌 Crear nueva tarea
router.post("/new", auth, async (req, res) => {
  const { title, description, priority, status } = req.body;
  await Task.create({ title, description, priority, status, user: req.user.id });
  res.redirect("/tasks");
});

// 📌 Formulario editar
router.get("/edit/:id", auth, async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.redirect("/tasks");
  res.render("form-task", { task });
});

// 📌 Guardar edición
router.post("/edit/:id", auth, async (req, res) => {
  const { title, description, priority, status } = req.body;
  await Task.findByIdAndUpdate(req.params.id, { title, description, priority, status });
  res.redirect("/tasks");
});

// 📌 Eliminar tarea
router.post("/delete/:id", auth, async (req, res) => {
  await Task.findByIdAndDelete(req.params.id);
  res.redirect("/tasks");
});

module.exports = router;
