const multer = require("multer");

const errorHandler = (err, req, res, next) => {
  console.error(err.message);
  const status = err.status || 500;

  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ error: "File too large! Maximum allowed size is 3MB." });
    }
    if (err.code === "LIMIT_UNEXPECTED_FILE") {
      return res.status(400).json({ error: "Too many files! Maximum allowed is 5 images." });
    }
    return res.status(400).json({ error: err.message });
  }

  if (err.message === "Only image files are allowed!") {
    return res.status(400).json({ error: err.message });
  }

  res.status(status).json({ error: err.message });
};

module.exports = errorHandler;