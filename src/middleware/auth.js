const jwt = require("jsonwebtoken");
const config = require("../config");
const db = require("../db");
const ApiError = require("../utils/ApiError");

module.exports = function auth(req, res, next) {
  try {
    const header = req.headers.authorization || "";

    if (!header) {
      throw ApiError.unauthorized(
        "Authorization header yuborilmadi. 'Bearer <token>' formatida yuboring"
      );
    }

    if (!header.startsWith("Bearer ")) {
      throw ApiError.unauthorized(
        "Token formati noto'g'ri. 'Bearer <token>' ko'rinishida bo'lishi kerak"
      );
    }

    const token = header.slice(7).trim();
    if (!token) {
      throw ApiError.unauthorized("Token bo'sh");
    }

    let payload;
    try {
      payload = jwt.verify(token, config.jwt.secret);
    } catch (err) {
      if (err.name === "TokenExpiredError") {
        throw ApiError.unauthorized("Token muddati tugagan, qaytadan login qiling");
      }
      if (err.name === "JsonWebTokenError") {
        throw ApiError.unauthorized("Token yaroqsiz yoki buzilgan");
      }
      throw ApiError.unauthorized("Tokenni tekshirishda xatolik");
    }

    const { users } = db.read();
    const user = users.find((u) => u.id === payload.sub);
    if (!user) {
      throw ApiError.unauthorized("Token egasi (foydalanuvchi) topilmadi");
    }

    req.user = { id: user.id, email: user.email, name: user.name };
    next();
  } catch (err) {
    next(err);
  }
};
