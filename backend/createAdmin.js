const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const AdminProfile = require("./models/AdminProfile");

require("dotenv").config();

const createAdmin = async () => {
  try {
    const name = process.argv[2];
    const email = process.argv[3];
    const password = process.argv[4];

    if (!name || !email || !password) {
      console.log(
        'Usage: node createAdmin.js "Admin Name" admin@example.com "Password"',
      );
      process.exit(1);
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected");

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      console.log("A user with this email already exists");
      process.exit(1);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Create admin account
    const admin = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "admin",
      emailVerified: true,
      authProvider: "local",
    });

    // Create linked admin profile
    await AdminProfile.create({
      user: admin._id,
    });

    console.log("Admin created successfully");
    console.log("Admin Profile created successfully");
    console.log("Admin ID:", admin._id);
    console.log("Admin Email:", admin.email);

    process.exit(0);
  } catch (error) {
    console.error("Error creating admin:", error.message);
    process.exit(1);
  }
};

createAdmin();
