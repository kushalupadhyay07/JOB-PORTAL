import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  UserRound,
  Building2,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Zap,
  TrendingUp,
} from "lucide-react";

import { BRAND } from "../../config/brand";
import loginHeroImage from "../../assets/login-hero.png";
import loginHeroMobileImage from "../../assets/login-hero-mobile.png";

import { registerUser } from "../../services/authService";

function SignupPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "jobseeker",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const { name, email, password, confirmPassword, role } = formData;

    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!role) {
      setError("Please select your account type.");
      return;
    }

    try {
      setLoading(true);

      const normalizedEmail = email.trim().toLowerCase();

      await registerUser({
        name: name.trim(),
        email: normalizedEmail,
        password,
        confirmPassword,
        role,
      });

      // Preserve email for the upcoming OTP verification page
      sessionStorage.setItem("jobportal_pending_email", normalizedEmail);

      navigate("/verify-email", {
        state: { email: normalizedEmail },
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Registration failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: Building2,
      title: "Top Companies",
      description: "Discover verified employers",
    },
    {
      icon: Zap,
      title: "Easy Apply",
      description: "Find your next opportunity",
    },
    {
      icon: TrendingUp,
      title: "Career Growth",
      description: "Grow with confidence",
    },
  ];

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-50";

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-100 via-slate-50 to-sky-100 p-3 sm:p-6">
      <section className="grid w-full max-w-[1480px] overflow-hidden rounded-[28px] border border-indigo-100 bg-white shadow-2xl shadow-indigo-200/40 lg:min-h-[820px] lg:grid-cols-[1.08fr_0.92fr]">
        {/* LEFT ILLUSTRATION */}
        <div className="order-2 flex min-w-0 flex-col bg-[#e7f3ff] lg:order-1">
          <div className="relative flex-1 overflow-hidden lg:min-h-[700px]">
            <picture>
              <source
                media="(max-width: 1023px)"
                srcSet={loginHeroMobileImage}
              />

              <img
                src={loginHeroImage}
                alt="Career growth and professional opportunities"
                className="block h-auto w-full object-contain lg:absolute lg:inset-0 lg:h-full lg:w-full lg:object-cover lg:object-center"
              />
            </picture>
          </div>

          {/* Feature Highlights */}
          <div className="grid grid-cols-3 gap-2 border-t border-blue-200/70 bg-gradient-to-r from-blue-50 to-indigo-50 p-3 sm:gap-3 sm:p-5">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="flex flex-col items-center justify-center rounded-xl border border-white/80 bg-white/75 px-2 py-4 text-center shadow-sm sm:px-3"
                >
                  <Icon size={24} className="mb-2 text-brand-600" />

                  <h3 className="text-xs font-bold text-slate-900 sm:text-sm">
                    {feature.title}
                  </h3>

                  <p className="mt-1 text-[10px] leading-4 text-slate-500 sm:text-xs">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT SIGNUP FORM */}
        <div className="order-1 flex items-center justify-center bg-white px-5 py-10 sm:px-10 lg:order-2 lg:px-12 xl:px-16">
          <div className="w-full max-w-md">
            {/* Back to Home */}
            <Link
              to="/"
              className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-brand-600"
            >
              <ArrowLeft size={16} />
              Back to Home
            </Link>

            {/* Brand Logo */}
            <Link
              to="/"
              className="mb-7 flex items-center justify-center gap-3"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-brand-600 text-white shadow-lg shadow-indigo-200">
                <BriefcaseBusiness size={30} />
              </div>

              <div>
                <p className="text-3xl font-extrabold tracking-tight text-slate-900">
                  {BRAND.name}
                </p>

                <p className="text-xs font-medium tracking-wide text-slate-500">
                  Learn · Grow · Achieve
                </p>
              </div>
            </Link>

            {/* Login / Signup Switch */}
            <div className="mb-7 grid grid-cols-2 rounded-full bg-indigo-50 p-1">
              <Link
                to="/login"
                className="rounded-full px-5 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-white hover:text-brand-600"
              >
                Login
              </Link>

              <button
                type="button"
                className="rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-bold text-white shadow-md"
              >
                Sign Up
              </button>
            </div>

            {/* Heading */}
            <div className="mb-6">
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
                Create Your Account
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Join us and take your next career step.
              </p>
            </div>

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Account Role */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  I want to join as
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        role: "jobseeker",
                      }))
                    }
                    className={`rounded-xl border p-3 text-left transition ${
                      formData.role === "jobseeker"
                        ? "border-brand-500 bg-brand-50 ring-2 ring-brand-100"
                        : "border-slate-200 bg-white hover:border-brand-200"
                    }`}
                  >
                    <UserRound
                      size={22}
                      className={
                        formData.role === "jobseeker"
                          ? "text-brand-600"
                          : "text-slate-400"
                      }
                    />

                    <p className="mt-2 text-sm font-bold text-slate-800">
                      Jobseeker
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Find your dream job
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        role: "recruiter",
                      }))
                    }
                    className={`rounded-xl border p-3 text-left transition ${
                      formData.role === "recruiter"
                        ? "border-brand-500 bg-brand-50 ring-2 ring-brand-100"
                        : "border-slate-200 bg-white hover:border-brand-200"
                    }`}
                  >
                    <Building2
                      size={22}
                      className={
                        formData.role === "recruiter"
                          ? "text-brand-600"
                          : "text-slate-400"
                      }
                    />

                    <p className="mt-2 text-sm font-bold text-slate-800">
                      Recruiter
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Hire great talent
                    </p>
                  </button>
                </div>
              </div>

              {/* Full Name */}
              <div>
                <label
                  htmlFor="signup-name"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Full Name
                </label>

                <div className="relative">
                  <UserRound
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="signup-name"
                    type="text"
                    name="name"
                    autoComplete="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="signup-email"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="signup-email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email address"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="signup-password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="signup-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    autoComplete="new-password"
                    minLength={6}
                    required
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Create a password"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-12 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-50"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-brand-600"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="signup-confirm-password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Confirm Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="signup-confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    autoComplete="new-password"
                    required
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter your password"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-12 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-50"
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-brand-600"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Creating Account..." : "Create Account"}

                {!loading && <ArrowRight size={19} />}
              </button>
            </form>

            {/* Login Link */}
            <div className="mt-6 text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-bold text-brand-600 hover:text-brand-700 hover:underline"
              >
                Login
              </Link>
            </div>

            {/* Security Note */}
            <p className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400">
              <ShieldCheck size={15} />
              Your information is securely protected.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default SignupPage;
