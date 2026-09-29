const bcrypt = require("bcrypt");
const User = require("../models/User");

const jwt = require("jsonwebtoken");

const generateOTP = require("../utils/generateOtp");
const {sendOTPEmail} = require("../utils/sendEmail");
const JobseekerProfile = require("../models/JobseekerProfile");
const RecruiterProfile = require("../models/RecruiterProfile");



const registerUser = async (req, res, next) => {

    try {

        const {
            name,
            email,
            password,
            role
        } = req.body;

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                message: "User already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const otp = generateOTP();

        const otpExpiresAt = new Date(
            Date.now() + 10 * 60 * 1000
        );

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role,
            emailVerified: false,
            authProvider: "local",
            otp,
            otpExpiresAt
        });

        // Create empty jobseeker or recruiter profile
        if (role === "jobseeker") {

              await JobseekerProfile.create({
              user: user._id
              });

        } else if (role === "recruiter") {

              await RecruiterProfile.create({
              user: user._id
         });

}

        await sendOTPEmail(email, otp);

        res.status(201).json({
            message: "User registered successfully. Please verify your email.",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                emailVerified: user.emailVerified,
                authProvider: user.authProvider
            }
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};
const loginUser = async (req, res) => {

    try {

        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        if (!user.emailVerified) {
            return res.status(403).json({
                message: "Please verify your email first"
            });
        }

        const token = jwt.sign(
            {
                userId: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                emailVerified: user.emailVerified,
                authProvider: user.authProvider
            }
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};
const verifyEmail = async (req, res) => {

    try {

        const { email, otp } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({
                message: "User not found"
            });
        }

        if (user.emailVerified) {
            return res.status(400).json({
                message: "Email is already verified"
            });
        }

        if (user.otp !== otp) {
            return res.status(400).json({
                message: "Invalid OTP"
            });
        }

        if (user.otpExpiresAt < new Date()) {
            return res.status(400).json({
                message: "OTP has expired"
            });
        }

        user.emailVerified = true;
        user.otp = undefined;
        user.otpExpiresAt = undefined;

        await user.save();

        res.status(200).json({
            message: "Email verified successfully"
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};
const resendOTP = async (req, res) => {

    try {

        const { email } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (user.emailVerified) {
            return res.status(400).json({
                message: "Email is already verified"
            });
        }

        const otp = generateOTP();

        const otpExpiresAt = new Date(
            Date.now() + 10 * 60 * 1000
        );

        user.otp = otp;
        user.otpExpiresAt = otpExpiresAt;

        await user.save();

        await sendOTPEmail(email, otp);

        res.status(200).json({
            message: "OTP resent successfully"
        });

    } catch (error) {

        res.status(500).json({
            message: "Server error",
            error: error.message
        });

    }
};
module.exports = { registerUser, loginUser, verifyEmail,resendOTP };