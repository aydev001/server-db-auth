const ApiError = require("../utils/ApiError");

function notFound(req, res, next) {
  next(ApiError.notFound(`Route topilmadi: ${req.method} ${req.originalUrl}`));
}

function errorHandler(err, req, res, next) {
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({
      error: {
        message: "JSON formati noto'g'ri",
        statusCode: 400,
      },
    });
  }

  const statusCode = err.statusCode || 500;
  const payload = {
    error: {
      message: err.message || "Server xatosi",
      statusCode,
    },
  };
  if (err.details) payload.error.details = err.details;

  if (statusCode >= 500) {
    console.error("[server error]", err);
  }

  res.status(statusCode).json(payload);
}

module.exports = { notFound, errorHandler };
