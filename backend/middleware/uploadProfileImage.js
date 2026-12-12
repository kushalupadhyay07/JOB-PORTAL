const multer = require("multer");
const path = require("path");

// OLD CODE: Local storage using multer.diskStorage()
// const fs = require("fs");

// const uploadDir = path.join(__dirname, "../uploads/profile-images");

// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     fs.mkdirSync(uploadDir, { recursive: true });
//     cb(null, uploadDir);
//   },

//   filename: (req, file, cb) => {
//     const extension = path.extname(file.originalname).toLowerCase();

//     const uniqueName = `profile-${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`;

//     cb(null, uniqueName);
//   },
// });

// NEW CODE: Temporary storage in memory
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedExtensions = [".jpg", ".jpeg", ".png", ".webp"];

  const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp"];

  const extension = path.extname(file.originalname).toLowerCase();

  if (
    allowedExtensions.includes(extension) &&
    allowedMimeTypes.includes(file.mimetype)
  ) {
    return cb(null, true);
  }

  cb(new Error("Only JPG, PNG and WebP images are allowed."));
};

const uploadProfileImage = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024,
  },
});

module.exports = uploadProfileImage;
