require("dotenv").config();

const required = ["JWT_SECRET"];
for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Konfiguratsiya xatosi: .env faylda "${key}" topilmadi`);
  }
}

module.exports = {
  port: Number(process.env.PORT) || 4000,
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  },
  bcrypt: {
    rounds: Number(process.env.BCRYPT_ROUNDS) || 10,
  },
};
