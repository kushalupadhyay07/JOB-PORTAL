let express = require("express");
let app = express();
let mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");
dotenv.config();
const MONGODB_URI = process.env.MONGODB_URI;

//Router
const authRouter = require("./routes/authRoutes");
const applicationRoutes = require("./routes/applicationRoutes");
const jobRouter = require("./routes/jobRoutes");
const jobseekerProfileRouter = require("./routes/jobseekerProfileRoutes");
const recruiterProfileRouter = require("./routes/recruiterProfileRoutes");
const companyRouter = require("./routes/companyRoutes");
const recruiterCompanyRequestRouter = require("./routes/recruiterCompanyRequestRoutes");
const adminRouter = require("./routes/adminRoutes");
const companyRequestRouter = require("./routes/companyRequestRoutes");
const branchRequestRouter = require("./routes/branchRequestRoutes");
const branchRouter = require("./routes/branchRoutes");
const interviewRouter = require("./routes/interviewRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const savedrouter = require("./routes/savedJobRoutes");

let cors = require("cors");

app.use(cors());

app.use(express.json()); // json request ko parse karne ke liey use hota hai mtlv react se jo bhi data bhejte hai usko parse karne ke liey use hota hai

app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
// Serve only public profile images
app.use(
  "/uploads/profile-images",
  express.static(path.join(__dirname, "uploads", "profile-images")),
);

app.use("/api/auth", authRouter);
app.use("/api", jobRouter);
app.use("/api", applicationRoutes);
app.use("/api", jobseekerProfileRouter);
app.use("/api", companyRouter);
app.use("/api", recruiterProfileRouter);
app.use("/api", adminRouter);
app.use("/api", recruiterCompanyRequestRouter);
app.use("/api", companyRequestRouter);
app.use("/api", branchRequestRouter);
app.use("/api", branchRouter);
app.use("/api", interviewRouter);
app.use("/api/notifications", notificationRoutes);
app.use("/api/saved-jobs", savedrouter);

const PORT = process.env.PORT || 3000;

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Error connecting to MongoDB:", err);
  });
