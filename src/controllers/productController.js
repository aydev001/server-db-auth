const crypto = require("crypto");

const db = require("../db");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");

function publicProduct(p, users = []) {
  const owner = users.find((u) => u.id === p.ownerId);
  return {
    id: p.id,
    title: p.title,
    description: p.description,
    price: p.price,
    image: p.image,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
    owner: owner ? { id: owner.id, name: owner.name } : null,
  };
}

function validateProductInput(body, { partial = false } = {}) {
  const errors = {};
  const { title, description, price, image } = body || {};

  if (!partial || title !== undefined) {
    if (typeof title !== "string" || title.trim().length < 2) {
      errors.title = "title kamida 2 ta belgidan iborat satr bo'lishi kerak";
    }
  }
  if (!partial || description !== undefined) {
    if (description !== undefined && typeof description !== "string") {
      errors.description = "description satr bo'lishi kerak";
    }
  }
  if (!partial || price !== undefined) {
    const num = Number(price);
    if (!Number.isFinite(num) || num < 0) {
      errors.price = "price musbat son bo'lishi kerak";
    }
  }
  if (image !== undefined && typeof image !== "string") {
    errors.image = "image satr (URL) bo'lishi kerak";
  }

  if (Object.keys(errors).length) {
    throw ApiError.badRequest("Mahsulot ma'lumotlari noto'g'ri", errors);
  }
}

exports.list = asyncHandler(async (req, res) => {
  const { products, users } = db.read();
  const { q, ownerId } = req.query;

  let result = products;
  if (ownerId) {
    result = result.filter((p) => p.ownerId === ownerId);
  }
  if (q) {
    const needle = String(q).toLowerCase();
    result = result.filter(
      (p) =>
        p.title.toLowerCase().includes(needle) ||
        (p.description || "").toLowerCase().includes(needle)
    );
  }

  res.json({
    count: result.length,
    products: result.map((p) => publicProduct(p, users)),
  });
});

exports.getOne = asyncHandler(async (req, res) => {
  const { products, users } = db.read();
  const product = products.find((p) => p.id === req.params.id);
  if (!product) {
    throw ApiError.notFound("Bunday id li mahsulot topilmadi");
  }
  res.json({ product: publicProduct(product, users) });
});

exports.create = asyncHandler(async (req, res) => {
  validateProductInput(req.body);
  const { title, description = "", price, image = "" } = req.body;

  const data = db.read();
  const newProduct = {
    id: crypto.randomUUID(),
    title: title.trim(),
    description: description.trim(),
    price: Number(price),
    image: image.trim(),
    ownerId: req.user.id,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  data.products.push(newProduct);
  db.write(data);

  res.status(201).json({
    message: "Mahsulot muvaffaqiyatli qo'shildi",
    product: publicProduct(newProduct, data.users),
  });
});

exports.update = asyncHandler(async (req, res) => {
  const data = db.read();
  const idx = data.products.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    throw ApiError.notFound("Bunday id li mahsulot topilmadi");
  }

  const product = data.products[idx];
  if (product.ownerId !== req.user.id) {
    throw ApiError.forbidden("Siz faqat o'zingiz qo'shgan mahsulotni o'zgartira olasiz");
  }

  validateProductInput(req.body, { partial: true });
  const { title, description, price, image } = req.body;

  if (title !== undefined) product.title = title.trim();
  if (description !== undefined) product.description = description.trim();
  if (price !== undefined) product.price = Number(price);
  if (image !== undefined) product.image = image.trim();
  product.updatedAt = new Date().toISOString();

  data.products[idx] = product;
  db.write(data);

  res.json({
    message: "Mahsulot yangilandi",
    product: publicProduct(product, data.users),
  });
});

exports.remove = asyncHandler(async (req, res) => {
  const data = db.read();
  const idx = data.products.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    throw ApiError.notFound("Bunday id li mahsulot topilmadi");
  }
  if (data.products[idx].ownerId !== req.user.id) {
    throw ApiError.forbidden("Siz faqat o'zingiz qo'shgan mahsulotni o'chira olasiz");
  }

  const [removed] = data.products.splice(idx, 1);
  db.write(data);

  res.json({
    message: "Mahsulot o'chirildi",
    product: publicProduct(removed, data.users),
  });
});
