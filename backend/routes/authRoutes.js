const express = require("express");

const { registerUser,loginUser } = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");

const authRouter = express.Router();

authRouter.post("/register", registerUser);
authRouter.post("/login", loginUser);


//testing purpose route to check if the user is authenticated
authRouter.get("/me", authMiddleware, (req, res) => {
    res.status(200).json({
        message: "Authenticated user",
        user: req.user
    });
});

module.exports = authRouter;