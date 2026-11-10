const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

const Application = require("../models/Application");

// DOWNLOAD APPLICATION RESUME
const downloadApplicationResume = async (req, res) => {
    try {
        const { applicationId } = req.params;

        // 1. Application ID validate karo
        if (!mongoose.isValidObjectId(applicationId)) {
            return res.status(400).json({
                message: "Invalid application ID"
            });
        }

        // 2. Application aur uski job ka recruiter find karo
        const application = await Application.findById(
            applicationId
        ).populate("job", "recruiter");

        if (!application) {
            return res.status(404).json({
                message: "Application not found"
            });
        }

        if (!application.job) {
            return res.status(404).json({
                message: "Associated job not found"
            });
        }

        // 3. Check karo ki logged-in recruiter isi job ka owner hai
        if (
            String(application.job.recruiter) !==
            String(req.user.userId)
        ) {
            return res.status(403).json({
                message: "You are not authorized to access this resume"
            });
        }

        // 4. Resume reference check karo
        if (!application.resume) {
            return res.status(404).json({
                message: "Resume not found"
            });
        }

        // 5. Resume folder ke andar ka absolute path banao
        const resumeRoot = path.resolve(
            __dirname,
            "..",
            "uploads",
            "resumes"
        );

        const resumePath = path.resolve(
            __dirname,
            "..",
            application.resume
        );

        // 6. Ensure karo ki path resumes folder ke andar hi hai
        if (!resumePath.startsWith(resumeRoot + path.sep)) {
            return res.status(400).json({
                message: "Invalid resume path"
            });
        }

        // 7. Check karo ki file exist karti hai
        const fileInfo = await fs.promises.stat(resumePath);

        if (!fileInfo.isFile()) {
            return res.status(404).json({
                message: "Resume file not found"
            });
        }

        // 8. Resume download karwao
        return res.download(
            resumePath,
            path.basename(resumePath),
            (error) => {
                if (error && !res.headersSent) {
                    console.error(error);

                    return res.status(500).json({
                        message: "Unable to download resume"
                    });
                }
            }
        );

    } catch (error) {
        if (error.code === "ENOENT") {
            return res.status(404).json({
                message: "Resume file not found"
            });
        }

        console.error(error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

module.exports = {
    downloadApplicationResume
};