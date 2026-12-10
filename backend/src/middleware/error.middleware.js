export const errorHandler = (err, req, res, next) => {
  console.error(err);

  if (err.code === 11000) {
    const duplicatedField = Object.keys(err.keyValue || {})[0];
    return res.status(409).json({
      success: false,
      message: duplicatedField
        ? `${duplicatedField} already exists`
        : "A record with this value already exists",
    });
  }

  if (err.name === "ValidationError" || err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }

  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500
        ? "Internal server error"
        : err.message || "Request failed",
  });
};
