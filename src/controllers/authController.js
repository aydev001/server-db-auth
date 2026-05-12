const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const db = require("../db");
const config = require("../config");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function signToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt };
}

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body || {};

  if (!name || !email || !password) {
    throw ApiError.badRequest("name, email va password — uchchalasi ham majburiy", {
      missing: {
        name: !name,
        email: !email,
        password: !password,
      },
    });
  }
  if (typeof name !== "string" || name.trim().length < 2) {
    throw ApiError.badRequest("name kamida 2 ta belgidan iborat bo'lishi kerak");
  }
  if (typeof email !== "string" || !EMAIL_RE.test(email)) {
    throw ApiError.badRequest("email formati noto'g'ri");
  }
  if (typeof password !== "string" || password.length < 6) {
    throw ApiError.badRequest("password kamida 6 ta belgidan iborat bo'lishi kerak");
  }

  const data = db.read();
  const normalizedEmail = email.toLowerCase().trim();

  if (data.users.some((u) => u.email === normalizedEmail)) {
    throw ApiError.conflict("Bu email allaqachon ro'yxatdan o'tgan");
  }

  const passwordHash = await bcrypt.hash(password, config.bcrypt.rounds);
  const newUser = {
    id: crypto.randomUUID(),
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  data.users.push(newUser);
  db.write(data);

  const token = signToken(newUser);
  res.status(201).json({
    message: "Ro'yxatdan o'tish muvaffaqiyatli",
    user: publicUser(newUser),
    token,
  });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    throw ApiError.badRequest("email va password majburiy");
  }

  const { users } = db.read();
  const user = users.find((u) => u.email === String(email).toLowerCase().trim());
  if (!user) {
    throw ApiError.unauthorized("Email yoki parol noto'g'ri");
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    throw ApiError.unauthorized("Email yoki parol noto'g'ri");
  }

  const token = signToken(user);
  res.json({
    message: "Tizimga muvaffaqiyatli kirdingiz",
    user: publicUser(user),
    token,
  });
});

exports.me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});
