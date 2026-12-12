const multer = require("multer");
const path = require("path");

// Allowed image formats
const allowedExtensions = [".jpg", ".jpeg", ".png", ".webp"];

const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp"];

// ==========================================
// OLD LOCAL STORAGE CODE (KEPT FOR REFERENCE)
// ==========================================

// const fs = require("fs");
// const crypto = require("crypto");

// const uploadDir = path.join(__dirname, "../uploads/identity-proofs");

// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     fs.mkdirSync(uploadDir, { recursive: true });
//     cb(null, uploadDir);
//   },

//   filename: (req, file, cb) => {
//     const extension = path.extname(file.originalname).toLowerCase();
//     const uniqueName = `identity-${Date.now()}-${crypto.randomUUID()}${extension}`;
//     cb(null, uniqueName);
//   },
// });

// ==========================================
// NEW MEMORY STORAGE
// ==========================================

const storage = multer.memoryStorage();

// ==========================================
// FILE VALIDATION
// ==========================================

const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase();

  if (
    allowedExtensions.includes(extension) &&
    allowedMimeTypes.includes(file.mimetype)
  ) {
    return cb(null, true);
  }

  cb(new Error("Only JPG, JPEG, PNG and WEBP images are allowed."));
};

// ==========================================
// MULTER CONFIGURATION
// ==========================================

const identityProofUpload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
});

module.exports = identityProofUpload;
