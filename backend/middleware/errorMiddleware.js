const multer = require("multer");

const errorMiddleware = (err, req, res, next) => {
    // Agar response pehle hi send ho chuka hai
    if (res.headersSent) {
        return next(err);
    }

    // 1. Multer ke errors handle karo
    if (err instanceof multer.MulterError) {

        if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({
                message: "Resume file must be 5 MB or smaller."
            });
        }

        if (err.code === "LIMIT_UNEXPECTED_FILE") {
            return res.status(400).json({
                message: 'Unexpected file field. Use one file field named "resume".'
            });
        }

        return res.status(400).json({
            message: "File upload failed."
        });
    }

    // 2. Hamare fileFilter ka custom error
    if (
        err.message ===
        "Only PDF, DOC and DOCX files are allowed."
    ) {
        return res.status(400).json({
            message: err.message
        });
    }

    // 3. Unknown server error
    console.error(err);

    return res.status(500).json({
        message: "Internal server error."
    });
};

module.exports = errorMiddleware;