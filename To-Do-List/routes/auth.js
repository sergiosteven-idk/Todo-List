const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { body, validationResult } = require("express-validator");

const router = express.Router();

router.get("/login", (req, res) => res.render("login", { error: req.flash("error") }));
router.get("/register", (req, res) => res.render("register", { error: req.flash("error") }));

router.post("/register",
  body("email").isEmail(),
  body("password").isLength({ min: 5 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      req.flash("error", "Datos inválidos");
      return res.redirect("/auth/register");
    }

    const { name, email, password } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    try {
      await User.create({ name, email, password: hashed });
      res.redirect("/auth/login");
    } catch (e) {
      req.flash("error", "Usuario ya existe");
      res.redirect("/auth/register");
    }
  }
);

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) {
    req.flash("error", "Credenciales inválidas");
    return res.redirect("/auth/login");
  }
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    req.flash("error", "Credenciales inválidas");
    return res.redirect("/auth/login");
  }
  const token = jwt.sign({ id: user._id, name: user.name }, process.env.JWT_SECRET, { expiresIn: "1h" });
  res.cookie("token", token, { httpOnly: true });
  res.redirect("/tasks");
});

router.get("/logout", (req, res) => {
  res.clearCookie("token");
  res.redirect("/auth/login");
});

module.exports = router;
