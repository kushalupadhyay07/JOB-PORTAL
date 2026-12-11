import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  BriefcaseBusiness,
  Mail,
  ShieldCheck,
  ArrowRight,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";

import { BRAND } from "../../config/brand";
import loginHeroImage from "../../assets/login-hero.png";
import loginHeroMobileImage from "../../assets/login-hero-mobile.png";

import { verifyEmail, resendOTP } from "../../services/authService";

function VerifyEmailPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const [email] = useState(
    () =>
      location.state?.email ||
      sessionStorage.getItem("jobportal_pending_email") ||
      "",
  );

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [verified, setVerified] = useState(false);

  const inputRefs = useRef([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  // Handle individual OTP input
  const handleOtpChange = (index, value) => {
    const digit = value.replace(/\D/g, "").slice(-1);

    const updatedOtp = otp.split("");
    updatedOtp[index] = digit;

    const nextOtp = updatedOtp.join("").slice(0, 6);

    setOtp(nextOtp);
    setError("");
    setMessage("");

    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Handle OTP paste
  const handlePaste = (e) => {
    e.preventDefault();

    const pastedValue = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pastedValue) return;

    setOtp(pastedValue);
    setError("");
    setMessage("");

    const nextIndex = Math.min(pastedValue.length, 5);
    inputRefs.current[nextIndex]?.focus();
  };

  // Handle Backspace and Arrow Keys
  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowRight" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Verify email
  const handleVerify = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (otp.length !== 6) {
      setError("Please enter the complete 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      await verifyEmail({
        email,
        otp,
      });

      sessionStorage.removeItem("jobportal_pending_email");

      setVerified(true);
      setOtp("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "OTP verification failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const handleResendOTP = async () => {
    setError("");
    setMessage("");

    try {
      setResending(true);

      const data = await resendOTP({ email });

      setOtp("");
      setMessage(data.message || "A new OTP has been sent to your email.");

      inputRefs.current[0]?.focus();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to resend OTP. Please try again.",
      );
    } finally {
      setResending(false);
    }
  };

  const features = [
    {
      icon: Mail,
      title: "Email Verification",
      description: "Secure account activation",
    },
    {
      icon: ShieldCheck,
      title: "Account Security",
      description: "Protect your account",
    },
  ];

  // Missing email state
  if (!email) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-100 via-slate-50 to-sky-100 px-4">
        <div className="w-full max-w-md rounded-2xl border border-indigo-100 bg-white p-8 text-center shadow-xl">
          <Mail size={40} className="mx-auto mb-4 text-indigo-500" />

          <h1 className="text-xl font-bold text-slate-900">
            Verification Email Missing
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Please register first to receive your verification OTP.
          </p>

          <Link
            to="/signup"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Go to Signup
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-100 via-slate-50 to-sky-100 p-3 sm:p-6">
      <section className="grid w-full max-w-[1480px] overflow-hidden rounded-[28px] border border-indigo-100 bg-white shadow-2xl shadow-indigo-200/40 lg:min-h-[760px] lg:grid-cols-[1.08fr_0.92fr]">
        {/* LEFT IMAGE */}
        <div className="order-2 flex min-w-0 flex-col bg-[#e7f3ff] lg:order-1">
          <div className="flex flex-1 items-center justify-center overflow-hidden">
            <picture className="block w-full">
              <source
                media="(max-width: 1023px)"
                srcSet={loginHeroMobileImage}
              />

              <img
                src={loginHeroImage}
                alt="Career growth illustration"
                className="block h-auto w-full object-contain object-center lg:max-h-[760px]"
              />
            </picture>
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-blue-200/70 bg-gradient-to-r from-blue-50 to-indigo-50 p-3 sm:gap-3 sm:p-5">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="flex flex-col items-center rounded-xl border border-white/80 bg-white/75 px-2 py-4 text-center shadow-sm sm:px-4"
                >
                  <Icon size={23} className="mb-2 text-brand-600" />

                  <p className="text-xs font-bold text-slate-900 sm:text-sm">
                    {feature.title}
                  </p>

                  <p className="mt-1 text-[10px] text-slate-500 sm:text-xs">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT OTP FORM */}
        <div className="order-1 flex items-center justify-center bg-white px-5 py-12 sm:px-10 lg:order-2 lg:px-12 xl:px-16">
          <div className="w-full max-w-md">
            {/* Brand */}
            <Link
              to="/"
              className="mb-9 flex items-center justify-center gap-3"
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

            {/* OTP Icon */}
            <div className="mb-6 flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-brand-600">
                <ShieldCheck size={34} />
              </div>
            </div>

            {verified ? (
              /* Success State */
              <div className="text-center">
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <CheckCircle2 size={38} />
                </div>

                <h1 className="text-3xl font-extrabold text-slate-900">
                  Email Verified!
                </h1>

                <p className="mt-3 text-sm leading-6 text-slate-500">
                  Your email address has been successfully verified. You can now
                  login to your account.
                </p>

                <Link
                  to="/login"
                  className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5"
                >
                  Continue to Login
                  <ArrowRight size={19} />
                </Link>
              </div>
            ) : (
              <>
                {/* Heading */}
                <div className="mb-8 text-center">
                  <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
                    Verify Your Email
                  </h1>

                  <p className="mt-3 text-sm leading-6 text-slate-500">
                    We've sent a 6-digit verification code to
                  </p>

                  <p className="mt-1 break-all font-semibold text-brand-600">
                    {email}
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

                {/* Success / Resend Message */}
                {message && (
                  <div
                    role="status"
                    className="mb-5 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
                  >
                    {message}
                  </div>
                )}

                {/* OTP Form */}
                <form onSubmit={handleVerify}>
                  <label className="mb-4 block text-center text-sm font-semibold text-slate-700">
                    Enter Verification Code
                  </label>

                  <div className="flex justify-center gap-2 sm:gap-3">
                    {Array.from({ length: 6 }).map((_, index) => (
                      <input
                        key={index}
                        ref={(element) => {
                          inputRefs.current[index] = element;
                        }}
                        type="text"
                        inputMode="numeric"
                        autoComplete={index === 0 ? "one-time-code" : "off"}
                        maxLength={1}
                        value={otp[index] || ""}
                        onChange={(e) => handleOtpChange(index, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(e, index)}
                        onPaste={handlePaste}
                        aria-label={`OTP digit ${index + 1}`}
                        className="h-12 w-10 rounded-xl border border-slate-200 bg-slate-50 text-center text-lg font-bold text-slate-800 outline-none transition focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-50 sm:h-14 sm:w-12 sm:text-xl"
                      />
                    ))}
                  </div>

                  <p className="mt-4 text-center text-xs text-slate-400">
                    OTP is valid for 10 minutes.
                  </p>

                  <button
                    type="submit"
                    disabled={loading || otp.length !== 6 || resending}
                    className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {loading ? "Verifying..." : "Verify Email"}
                    {!loading && <ArrowRight size={19} />}
                  </button>
                </form>

                {/* Resend OTP */}
                <div className="mt-7 text-center">
                  <p className="text-sm text-slate-500">
                    Didn't receive the code?
                  </p>

                  <button
                    type="button"
                    onClick={handleResendOTP}
                    disabled={resending || loading}
                    className="mt-2 inline-flex items-center gap-2 text-sm font-bold text-brand-600 transition hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <RefreshCw
                      size={16}
                      className={resending ? "animate-spin" : ""}
                    />

                    {resending ? "Sending OTP..." : "Resend OTP"}
                  </button>
                </div>

                <div className="mt-8 text-center text-sm text-slate-500">
                  Wrong email address?{" "}
                  <Link
                    to="/signup"
                    className="font-bold text-brand-600 hover:underline"
                  >
                    Register again
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default VerifyEmailPage;
