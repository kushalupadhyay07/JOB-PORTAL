import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Building2,
  Zap,
  TrendingUp,
} from "lucide-react";

import { BRAND } from "../../config/brand";

import loginHeroImage from "../../assets/login-hero.png";
import loginHeroMobileImage from "../../assets/login-hero-mobile.png";

import { loginUser, resendOTP } from "../../services/authService";
import { saveAuthData } from "../../utils/authStorage";
import { useAuth } from "../../context/AuthContext";

function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const [verificationRequired, setVerificationRequired] = useState(false);
  const [resendingOtp, setResendingOtp] = useState(false);

  // Handle Login
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setInfo("");
    setVerificationRequired(false);

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const data = await loginUser({
        email: normalizedEmail,
        password,
      });

      if (!data?.token || !data?.user) {
        throw new Error("Invalid login response from server.");
      }

      saveAuthData(data, rememberMe);
      login(data.user);

      const redirectTo = location.state?.from;

      const defaultRoute = data.user.role === "jobseeker" ? "/jobseeker" : "/";

      navigate(
        redirectTo
          ? {
              pathname: redirectTo.pathname || defaultRoute,
              search: redirectTo.search || "",
              hash: redirectTo.hash || "",
            }
          : defaultRoute,
        { replace: true },
      );
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.message ||
        "Login failed. Please try again.";

      setError(message);

      // Show verification option only for unverified email
      setVerificationRequired(
        message.toLowerCase().includes("verify your email"),
      );
    } finally {
      setLoading(false);
    }
  };

  // Forgot Password
  const handleForgotPassword = () => {
    setError("");
    setInfo(
      "Password recovery is coming soon. Please contact support if you need help.",
    );
  };

  // Resend OTP and Verify Email
  const handleVerifyEmail = async () => {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError("Please enter your email address first.");
      return;
    }

    try {
      setResendingOtp(true);
      setError("");
      setInfo("");

      await resendOTP({
        email: normalizedEmail,
      });

      sessionStorage.setItem("jobportal_pending_email", normalizedEmail);

      navigate("/verify-email", {
        state: { email: normalizedEmail },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to resend OTP. Please try again.",
      );
    } finally {
      setResendingOtp(false);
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

  const clearMessages = () => {
    setError("");
    setInfo("");
    setVerificationRequired(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-100 via-slate-50 to-sky-100 p-3 sm:p-6">
      <section className="grid w-full max-w-[1480px] overflow-hidden rounded-[28px] border border-indigo-100 bg-white shadow-2xl shadow-indigo-200/40 lg:min-h-[820px] lg:grid-cols-[1.08fr_0.92fr]">
        {/* LEFT SIDE - CAREER IMAGE */}
        <div className="order-2 flex min-w-0 flex-col bg-[#e7f3ff] lg:order-1">
          <div className="flex flex-1 items-center justify-center overflow-hidden">
            <picture className="block w-full">
              <source
                media="(max-width: 1023px)"
                srcSet={loginHeroMobileImage}
              />

              <img
                src={loginHeroImage}
                alt="From childhood dreams to a successful career"
                className="block h-auto w-full object-contain object-center lg:max-h-[820px]"
              />
            </picture>
          </div>

          {/* Feature Highlights */}
          <div className="grid grid-cols-3 gap-2 border-t border-blue-200/70 bg-gradient-to-r from-blue-50 to-indigo-50 p-3 sm:gap-3 sm:p-5 lg:p-5">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="flex flex-col items-center justify-center rounded-xl border border-white/80 bg-white/75 px-2 py-4 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-md sm:px-3"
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

        {/* RIGHT SIDE - LOGIN FORM */}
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
              className="mb-8 flex items-center justify-center gap-3"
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
            <div className="mb-8 grid grid-cols-2 rounded-full bg-indigo-50 p-1">
              <button
                type="button"
                className="rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-bold text-white shadow-md"
              >
                Login
              </button>

              <Link
                to="/signup"
                className="rounded-full px-5 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-white hover:text-brand-600"
              >
                Sign Up
              </Link>
            </div>

            {/* Welcome Heading */}
            <div className="mb-7">
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
                Welcome Back!
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Login to continue your journey.
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {/* Email Verification Option */}
            {verificationRequired && (
              <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
                <p className="text-sm font-semibold text-amber-800">
                  Your email is not verified yet.
                </p>

                <p className="mt-1 text-xs leading-5 text-amber-700">
                  Verify your email to activate your account and continue.
                </p>

                <button
                  type="button"
                  onClick={handleVerifyEmail}
                  disabled={resendingOtp || loading}
                  className="mt-3 inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {resendingOtp
                    ? "Sending OTP..."
                    : "Verify Email & Resend OTP"}

                  {!resendingOtp && <ArrowRight size={16} />}
                </button>
              </div>
            )}

            {/* Information Message */}
            {info && (
              <div
                role="status"
                className="mb-5 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm text-indigo-700"
              >
                {info}
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email */}
              <div>
                <label
                  htmlFor="login-email"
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
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearMessages();
                    }}
                    placeholder="Enter your email address"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-50"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="login-password"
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
                    id="login-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      clearMessages();
                    }}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-12 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-50"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-brand-600"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              {/* Remember Me / Forgot Password */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 accent-indigo-600"
                  />
                  Remember me
                </label>

                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-sm font-semibold text-brand-600 transition hover:text-brand-700 hover:underline"
                >
                  Forgot Password?
                </button>
              </div>

              {/* Login Button */}
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Logging in..." : "Login"}

                {!loading && <ArrowRight size={19} />}
              </button>
            </form>

            {/* Signup Link */}
            <div className="mt-8 text-center text-sm text-slate-500">
              Don't have an account?{" "}
              <Link
                to="/signup"
                className="font-bold text-brand-600 hover:text-brand-700 hover:underline"
              >
                Sign Up
              </Link>
            </div>

            {/* Bottom Text */}
            <p className="mt-8 text-center text-xs leading-5 text-slate-400">
              By continuing, you agree to use the platform responsibly.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default LoginPage;
