import { useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  ShieldCheck,
  Phone,
  MapPin,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Pencil,
  Save,
  X,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  LockKeyhole,
  Globe2,
  AtSign,
  Sparkles,
} from "lucide-react";

import {
  getAdminProfile,
  updateAdminProfile,
} from "../../services/adminService";

function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

function formatDate(date) {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function AdminProfile() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);

  const [formData, setFormData] = useState({
    phone: "",
    bio: "",
    city: "",
    country: "India",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAdminProfile();

      setUser(response.user);
      setProfile(response.profile);

      setFormData({
        phone: response.profile?.phone || "",
        bio: response.profile?.bio || "",
        city: response.profile?.location?.city || "",
        country: response.profile?.location?.country || "India",
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load admin profile.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCancel = () => {
    setFormData({
      phone: profile?.phone || "",
      bio: profile?.bio || "",
      city: profile?.location?.city || "",
      country: profile?.location?.country || "India",
    });

    setEditing(false);
    setError("");
    setSuccess("");
  };

  const handleSave = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await updateAdminProfile({
        phone: formData.phone.trim(),
        bio: formData.bio.trim(),
        location: {
          city: formData.city.trim(),
          country: formData.country.trim(),
        },
      });

      setProfile(response.profile);

      setFormData({
        phone: response.profile?.phone || "",
        bio: response.profile?.bio || "",
        city: response.profile?.location?.city || "",
        country: response.profile?.location?.country || "India",
      });

      setEditing(false);
      setSuccess("Profile updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update admin profile.",
      );
    } finally {
      setSaving(false);
    }
  };

  const Field = ({
    label,
    name,
    value,
    onChange,
    icon: Icon,
    placeholder,
    disabled = false,
    type = "text",
  }) => (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <div className="relative">
        <Icon
          size={17}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          disabled={disabled}
          placeholder={placeholder}
          className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3.5 pl-11 pr-4 text-sm font-medium text-slate-800 outline-none transition-all placeholder:font-normal placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
        />
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex min-h-[450px] flex-col items-center justify-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50">
          <LoaderCircle size={32} className="animate-spin text-indigo-600" />
        </div>
        <div className="text-center">
          <p className="font-bold text-slate-800">Loading your profile</p>
          <p className="mt-1 text-sm text-slate-400">Please wait a moment...</p>
        </div>
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <div className="mb-4 rounded-2xl bg-rose-50 p-4 text-rose-500">
          <AlertCircle size={32} />
        </div>

        <h2 className="text-lg font-bold text-slate-900">
          Unable to load profile
        </h2>

        <p className="mt-2 text-sm text-rose-600">{error}</p>

        <button
          onClick={fetchProfile}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7 pb-8">
      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-indigo-600">
            <Sparkles size={16} />
            Account Management
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            My Profile
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage your personal information and administrator account.
          </p>
        </div>

        {!editing && (
          <button
            onClick={() => {
              setEditing(true);
              setError("");
              setSuccess("");
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700"
          >
            <Pencil size={16} />
            Edit Profile
          </button>
        )}
      </div>

      {/* ALERTS */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
          <AlertCircle size={19} />
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-700">
          <CheckCircle2 size={19} />
          {success}
        </div>
      )}

      {/* PROFILE HERO */}
      <div className="relative overflow-hidden rounded-3xl bg-[#111C35] shadow-xl shadow-slate-200">
        {/* Background decoration */}
        <div className="pointer-events-none absolute -right-16 -top-32 h-80 w-80 rounded-full border-[45px] border-white/[0.04]" />
        <div className="pointer-events-none absolute -right-8 -bottom-48 h-96 w-96 rounded-full border-[55px] border-indigo-400/[0.08]" />
        <div className="pointer-events-none absolute right-1/3 top-0 h-full w-px rotate-12 bg-white/[0.04]" />

        <div className="relative z-10 flex flex-col gap-7 p-6 sm:p-9 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            {/* Avatar */}
            <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl border border-white/20 bg-gradient-to-br from-indigo-400 to-violet-700 text-3xl font-extrabold text-white shadow-xl shadow-black/20 sm:h-28 sm:w-28">
              {getInitials(user?.name || "Admin")}

              <span className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-xl border-4 border-[#111C35] bg-emerald-500 text-white">
                <CheckCircle2 size={15} />
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
                  {user?.name || "Administrator"}
                </h2>

                <span className="rounded-lg border border-indigo-300/20 bg-indigo-400/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-indigo-200">
                  Admin
                </span>
              </div>

              <p className="text-sm text-slate-300">{user?.email}</p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                  <ShieldCheck size={15} />
                  {user?.accountStatus || "Administrator"}
                </span>

                <span className="h-1 w-1 rounded-full bg-slate-500" />

                <span className="text-xs text-slate-400">
                  Member since {formatDate(user?.createdAt)}
                </span>
              </div>
            </div>
          </div>

          {/* Right side */}
          <div className="flex flex-wrap gap-3">
            <div className="min-w-[145px] rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm">
              <div className="mb-2 flex items-center gap-2 text-indigo-300">
                <LockKeyhole size={16} />
                <span className="text-xs font-semibold">Account Role</span>
              </div>
              <p className="text-lg font-bold text-white">Administrator</p>
            </div>

            <div className="min-w-[145px] rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm">
              <div className="mb-2 flex items-center gap-2 text-emerald-300">
                <ShieldCheck size={16} />
                <span className="text-xs font-semibold">Email Status</span>
              </div>
              <p className="text-lg font-bold text-white">
                {user?.emailVerified ? "Verified" : "Pending"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN */}
        <div className="space-y-6 lg:col-span-4">
          {/* Account details */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <ShieldCheck size={20} />
              </div>

              <h3 className="text-base font-bold text-slate-900">
                Account Information
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                Your registered account details.
              </p>
            </div>

            <div className="space-y-5">
              {[
                {
                  icon: Mail,
                  label: "Email Address",
                  value: user?.email,
                },
                {
                  icon: UserRound,
                  label: "Account Role",
                  value: user?.role,
                },
                {
                  icon: CalendarDays,
                  label: "Joined On",
                  value: formatDate(user?.createdAt),
                },
                {
                  icon: CheckCircle2,
                  label: "Email Verification",
                  value: user?.emailVerified ? "Verified" : "Not verified",
                },
              ].map((item, index) => {
                const Icon = item.icon;

                return (
                  <div key={index} className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-500">
                      <Icon size={18} />
                    </div>

                    <div className="min-w-0 flex-1 border-b border-slate-100 pb-4">
                      <p className="text-xs font-medium text-slate-400">
                        {item.label}
                      </p>

                      <p className="mt-1 break-words text-sm font-bold text-slate-800">
                        {item.value || "Not provided"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Admin identity */}
          <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-violet-50 p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-white p-3 text-indigo-600 shadow-sm">
                <LockKeyhole size={20} />
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Administrator Access
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Protected administrator account.
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between rounded-xl border border-white bg-white/80 p-3">
              <span className="text-xs font-semibold text-slate-600">
                Account Security
              </span>

              <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Active
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-8">
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            {/* Section heading */}
            <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-6 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Personal Information
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  Your contact details and personal introduction.
                </p>
              </div>

              {editing && (
                <span className="flex w-fit items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-600">
                  <Pencil size={13} />
                  Editing Mode
                </span>
              )}
            </div>

            <form onSubmit={handleSave} className="space-y-6 p-6">
              {/* Basic details */}
              <div>
                <div className="mb-5 flex items-center gap-2">
                  <div className="h-5 w-1 rounded-full bg-indigo-600" />
                  <h4 className="text-sm font-bold text-slate-800">
                    Basic Details
                  </h4>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Field
                    label="Full Name"
                    value={user?.name || ""}
                    icon={UserRound}
                    disabled
                  />

                  <Field
                    label="Phone Number"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    icon={Phone}
                    placeholder="Enter phone number"
                    disabled={!editing}
                  />

                  <Field
                    label="Designation"
                    value={profile?.designation || "Administrator"}
                    icon={BriefcaseBusiness}
                    disabled
                  />

                  <Field
                    label="Department"
                    value={profile?.department || "Administration"}
                    icon={Building2}
                    disabled
                  />
                </div>
              </div>

              <div className="h-px bg-slate-100" />

              {/* Location */}
              <div>
                <div className="mb-5 flex items-center gap-2">
                  <div className="h-5 w-1 rounded-full bg-indigo-600" />
                  <h4 className="text-sm font-bold text-slate-800">
                    Location Details
                  </h4>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Field
                    label="City"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    icon={MapPin}
                    placeholder="Enter your city"
                    disabled={!editing}
                  />

                  <Field
                    label="Country"
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    icon={Globe2}
                    placeholder="Enter your country"
                    disabled={!editing}
                  />
                </div>
              </div>

              <div className="h-px bg-slate-100" />

              {/* About */}
              <div>
                <div className="mb-4 flex items-center gap-2">
                  <div className="h-5 w-1 rounded-full bg-indigo-600" />
                  <h4 className="text-sm font-bold text-slate-800">About Me</h4>
                </div>

                <textarea
                  name="bio"
                  rows={5}
                  maxLength={300}
                  value={formData.bio}
                  onChange={handleChange}
                  disabled={!editing}
                  placeholder="Write something about yourself..."
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-6 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                />

                <div className="mt-2 flex justify-between text-xs text-slate-400">
                  <span>Maximum 300 characters</span>
                  <span className="font-semibold">
                    {formData.bio.length}/300
                  </span>
                </div>
              </div>

              {/* Buttons */}
              {editing && (
                <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={saving}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-6 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    <X size={17} />
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving ? (
                      <>
                        <LoaderCircle size={17} className="animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save size={17} />
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              )}
            </form>
          </div>

          {/* Bottom note */}
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="rounded-lg bg-white p-2 text-slate-500">
              <ShieldCheck size={17} />
            </div>

            <div>
              <p className="text-xs font-bold text-slate-700">
                Account Privacy
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                Your account information is managed securely. Contact details
                and personal information can be updated using the edit profile
                option.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminProfile;
