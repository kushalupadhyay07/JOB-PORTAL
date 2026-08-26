const express = require("express");
const { body } = require("express-validator");

const { registerUser,loginUser } = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");
const validationMiddleware = require("../middleware/validationMiddleware");

const authRouter = express.Router();

authRouter.post(
    "/register",

    [
        body("name")
            .trim()
            .notEmpty()
            .withMessage("Name is required"),

        body("email")
            .trim()
            .isEmail()
            .withMessage("Please enter a valid email"),

        body("password")
            .isLength({ min: 6 })
            .withMessage("Password must be at least 6 characters long"),

        body("confirmPassword")
            .notEmpty()
            .withMessage("Confirm password is required")
            .custom((value, { req }) => {

                if (value !== req.body.password) {
                    throw new Error("Passwords do not match");
                }

                return true;
            }),

        body("role")
            .optional()
            .isIn(["jobseeker", "recruiter"])
            .withMessage("Invalid role")
    ],

    validationMiddleware,

    registerUser
);
authRouter.post("/login", loginUser);


//testing purpose route to check if the user is authenticated
authRouter.get("/me", authMiddleware, (req, res) => {
    res.status(200).json({
        message: "Authenticated user",
        user: req.user
    });
});

module.exports = authRouter;