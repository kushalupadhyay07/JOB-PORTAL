import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Search,
  UserRound,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  FileText,
  UserCheck,
  CalendarDays,
  MapPin,
  Building2,
  Sparkles,
  CheckCircle2,
  Circle,
  BriefcaseBusiness,
  Clock3,
  Target,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { useSavedJobs } from "../../context/SavedJobsContext";

import { getMyProfile } from "../../services/jobseekerProfileService";
import { getMyApplications } from "../../services/applicationService";
import { getJobs } from "../../services/jobService";

import JobCard from "../../components/job/JobCard";
import { getNearbyJobs } from "../../services/jobService";
import jobseekerHero from "../../assets/jobseeker/jobseeker-hero.png";

// ==========================================
// STATISTICS CARD
// ==========================================

function StatCard({ title, value, description, icon: Icon, color }) {
  const styles = {
    blue: "bg-blue-50 text-blue-600",
    violet: "bg-violet-50 text-violet-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>

          <h3 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
            {value}
          </h3>
        </div>

        <div className={`rounded-xl p-3 ${styles[color]}`}>
          <Icon size={22} />
        </div>
      </div>

      <p className="mt-4 text-xs text-slate-400">{description}</p>
    </div>
  );
}

// ==========================================
// QUICK ACTION CARD
// ==========================================

function QuickAction({ title, description, icon: Icon, link, color }) {
  return (
    <Link
      to={link}
      className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md"
    >
      <div className={`rounded-xl p-3 ${color}`}>
        <Icon size={22} />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="font-bold text-slate-800 transition group-hover:text-indigo-600">
          {title}
        </h3>

        <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
      </div>

      <ArrowUpRight
        size={18}
        className="shrink-0 text-slate-400 transition group-hover:text-indigo-600"
      />
    </Link>
  );
}

// ==========================================
// PROFILE COMPLETION
// ==========================================

function ProfileCompletion({ profile, loading, error }) {
  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-medium text-slate-500">
          Loading profile completion...
        </p>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="font-bold text-slate-900">Profile Completion</h3>

        <p className="mt-3 text-sm text-slate-500">
          Profile completion information is currently unavailable.
        </p>

        <Link
          to="/jobseeker/profile"
          className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-indigo-600 hover:text-indigo-700"
        >
          Open My Profile
          <ArrowRight size={16} />
        </Link>
      </div>
    );
  }

  const checks = [
    {
      label: "Add profile photo",
      completed: Boolean(profile.profileImage),
    },
    {
      label: "Add phone number",
      completed: Boolean(profile.phone),
    },
    {
      label: "Add professional headline",
      completed: Boolean(profile.headline),
    },
    {
      label: "Write About section",
      completed: Boolean(profile.about),
    },
    {
      label: "Add technical skills",
      completed: Array.isArray(profile.skills) && profile.skills.length > 0,
    },
    {
      label: "Add education details",
      completed:
        Array.isArray(profile.education) && profile.education.length > 0,
    },
    {
      label: "Upload resume",
      completed: Boolean(profile.resume),
    },
    {
      label: "Add project or work experience",
      completed:
        (profile.projects?.length || 0) > 0 ||
        (profile.experience?.length || 0) > 0,
    },
    {
      label: "Add your location",
      completed: Boolean(profile.location?.city && profile.location?.state),
    },
    {
      label: "Add a professional link",
      completed: Boolean(
        profile.socialLinks?.linkedin ||
        profile.socialLinks?.github ||
        profile.socialLinks?.portfolio ||
        profile.socialLinks?.website,
      ),
    },
  ];

  const completedCount = checks.filter((item) => item.completed).length;

  const percentage = Math.round((completedCount / checks.length) * 100);

  const pendingItems = checks.filter((item) => !item.completed);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            Profile Completion
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            Complete your profile to stand out to recruiters.
          </p>
        </div>

        <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
          <Target size={21} />
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-600">
          Your progress
        </span>

        <span className="text-xl font-extrabold text-indigo-600">
          {percentage}%
        </span>
      </div>

      <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-blue-500 transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <p className="mt-3 text-xs text-slate-400">
        {completedCount} out of {checks.length} profile sections completed
      </p>

      <div className="mt-6 space-y-3">
        {pendingItems.length > 0 ? (
          <>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Complete these sections
            </p>

            {pendingItems.slice(0, 4).map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-3 text-sm text-slate-600"
              >
                <Circle size={15} className="text-slate-300" />
                {item.label}
              </div>
            ))}

            {pendingItems.length > 4 && (
              <p className="text-xs text-slate-400">
                And {pendingItems.length - 4} more...
              </p>
            )}
          </>
        ) : (
          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">
            <CheckCircle2 size={18} />
            Your profile is complete!
          </div>
        )}
      </div>

      <Link
        to="/jobseeker/profile"
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-indigo-700"
      >
        Complete Your Profile
        <ArrowRight size={17} />
      </Link>
    </div>
  );
}

// ==========================================
// APPLICATION DATE FORMATTER
// ==========================================

function formatApplicationDate(dateValue) {
  if (!dateValue) return "Date unavailable";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// ==========================================
// RECENT APPLICATIONS
// ==========================================

function RecentApplications({ applications, loading, error }) {
  const statusStyles = {
    applied: "bg-blue-50 text-blue-700",
    shortlisted: "bg-violet-50 text-violet-700",
    rejected: "bg-red-50 text-red-700",
    selected: "bg-emerald-50 text-emerald-700",
    withdrawn: "bg-slate-100 text-slate-600",
  };

  const recentApplications = applications.slice(0, 3);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            Recent Applications
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            Keep track of your job applications.
          </p>
        </div>

        <Link
          to="/jobseeker/applications"
          className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700"
        >
          View All
          <ArrowUpRight size={15} />
        </Link>
      </div>

      {loading ? (
        <div className="mt-7 rounded-xl bg-slate-50 px-5 py-10 text-center text-sm text-slate-500">
          Loading your applications...
        </div>
      ) : error ? (
        <div className="mt-7 rounded-xl bg-red-50 px-5 py-10 text-center text-sm text-red-600">
          Unable to load your applications. Please try again later.
        </div>
      ) : recentApplications.length > 0 ? (
        <div className="mt-5 divide-y divide-slate-100">
          {recentApplications.map((application) => {
            const job = application.job;

            const companyName =
              job?.company?.name || "Company details unavailable";

            const location = [job?.branch?.city, job?.branch?.state]
              .filter(Boolean)
              .join(", ");

            const status = String(
              application.status || "applied",
            ).toLowerCase();

            const statusLabel = status
              .replace(/_/g, " ")
              .replace(/\b\w/g, (char) => char.toUpperCase());

            const statusClass =
              statusStyles[status] || "bg-slate-100 text-slate-600";

            const applicationContent = (
              <>
                <div className="min-w-0 flex-1">
                  <h4 className="truncate font-bold text-slate-800 transition group-hover:text-indigo-600">
                    {job?.title || "Job details unavailable"}
                  </h4>

                  <p className="mt-1 text-sm text-slate-500">{companyName}</p>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
                    {location && (
                      <span className="flex items-center gap-1">
                        <MapPin size={13} />
                        {location}
                      </span>
                    )}

                    {job?.jobType && (
                      <span className="flex items-center gap-1">
                        <BriefcaseBusiness size={13} />
                        {job.jobType}
                      </span>
                    )}

                    <span className="flex items-center gap-1">
                      <CalendarDays size={13} />
                      {formatApplicationDate(application.appliedAt)}
                    </span>
                  </div>
                </div>

                <span
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${statusClass}`}
                >
                  {statusLabel}
                </span>
              </>
            );

            return job?._id ? (
              <Link
                key={application._id}
                to={`/jobseeker/jobs/${job._id}`}
                className="group flex items-center gap-4 py-5 transition hover:bg-slate-50"
              >
                {applicationContent}
              </Link>
            ) : (
              <div
                key={application._id}
                className="flex items-center gap-4 py-5"
              >
                {applicationContent}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-7 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-5 py-10 text-center">
          <div className="rounded-2xl bg-blue-100 p-4 text-blue-600">
            <FileText size={28} />
          </div>

          <h4 className="mt-4 font-bold text-slate-800">No applications yet</h4>

          <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">
            Once you start applying for jobs, your recent applications and their
            status will appear here.
          </p>

          <Link
            to="/jobseeker/jobs"
            className="mt-5 inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-white px-4 py-2.5 text-sm font-bold text-indigo-600 transition hover:bg-indigo-50"
          >
            <Search size={16} />
            Find Your First Job
          </Link>
        </div>
      )}
    </div>
  );
}

// ==========================================
// RECOMMENDED JOBS
// ==========================================

function RecommendedJobs({ jobs, loading, error }) {
  return (
    <section>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Recommended Jobs</h3>

          <p className="mt-1 text-xs text-slate-500">
            Opportunities selected based on your profile.
          </p>
        </div>

        <Link
          to="/jobseeker/jobs"
          className="inline-flex items-center gap-1 text-sm font-bold text-indigo-600 hover:text-indigo-700"
        >
          View All Jobs
          <ArrowUpRight size={16} />
        </Link>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm text-slate-500">
            Finding opportunities for you...
          </p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      ) : jobs.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {jobs.map((job) => (
            <JobCard key={job._id} job={job} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-10 text-center">
          <BriefcaseBusiness size={30} className="mx-auto text-slate-400" />

          <h4 className="mt-4 font-bold text-slate-800">
            No recommendations available
          </h4>

          <p className="mt-2 text-sm text-slate-500">
            Complete your profile or explore the latest job openings.
          </p>

          <Link
            to="/jobseeker/jobs"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700"
          >
            Explore Jobs
            <ArrowRight size={16} />
          </Link>
        </div>
      )}
    </section>
  );
}

// ==========================================
// MAIN DASHBOARD
// ==========================================

function JobseekerDashboard() {
  const { user } = useAuth();

  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState(false);

  const [applications, setApplications] = useState([]);
  const [applicationLoading, setApplicationLoading] = useState(true);
  const [applicationError, setApplicationError] = useState(false);

  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [recommendedLoading, setRecommendedLoading] = useState(true);
  const [recommendedError, setRecommendedError] = useState("");

  const { savedJobs, loading: savedJobsLoading } = useSavedJobs();

  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";

  // ==========================================
  // FETCH PROFILE
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    const fetchProfile = async () => {
      try {
        setProfileLoading(true);
        setProfileError(false);

        const data = await getMyProfile();

        if (!cancelled) {
          setProfile(data.profile || null);
        }
      } catch (error) {
        if (!cancelled) {
          setProfileError(true);
        }
      } finally {
        if (!cancelled) {
          setProfileLoading(false);
        }
      }
    };

    fetchProfile();

    return () => {
      cancelled = true;
    };
  }, []);

  // ==========================================
  // FETCH APPLICATIONS
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    const fetchApplications = async () => {
      try {
        setApplicationLoading(true);
        setApplicationError(false);

        const data = await getMyApplications();

        if (!cancelled) {
          setApplications(
            Array.isArray(data.applications) ? data.applications : [],
          );
        }
      } catch (error) {
        if (!cancelled) {
          setApplicationError(true);
        }
      } finally {
        if (!cancelled) {
          setApplicationLoading(false);
        }
      }
    };

    fetchApplications();

    return () => {
      cancelled = true;
    };
  }, []);

  // ==========================================
  // RECOMMENDED JOBS
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    // Wait until profile and applications have loaded
    if (profileLoading || applicationLoading) {
      return () => {
        cancelled = true;
      };
    }

    const normalizeSkill = (skill) => {
      const value =
        typeof skill === "object"
          ? skill?.name || skill?.title || skill?.skill
          : skill;

      return String(value || "")
        .trim()
        .toLowerCase();
    };

    const fetchRecommendedJobs = async () => {
      try {
        setRecommendedLoading(true);
        setRecommendedError("");

        const data = await getJobs({
          page: 1,
          limit: 50,
        });

        const jobs = Array.isArray(data.jobs) ? data.jobs : [];

        if (cancelled) return;

        // Profile skills
        const profileSkills = (profile?.skills || [])
          .map(normalizeSkill)
          .filter(Boolean);

        // Preferred location
        const preferredCity = profile?.location?.city?.trim().toLowerCase();

        const preferredState = profile?.location?.state?.trim().toLowerCase();

        // Exclude already applied jobs
        const appliedJobIds = new Set(
          applications
            .map((application) => application.job?._id)
            .filter(Boolean)
            .map(String),
        );

        const availableJobs = jobs.filter(
          (job) => !appliedJobIds.has(String(job._id)),
        );

        // Calculate job relevance
        const rankedJobs = availableJobs.map((job) => {
          const jobSkills = (job.skills || [])
            .map(normalizeSkill)
            .filter(Boolean);

          const matchedSkills = profileSkills.filter((skill) =>
            jobSkills.includes(skill),
          );

          const jobCity = (job.location?.city || job.branch?.city || "")
            .trim()
            .toLowerCase();

          const jobState = (job.location?.state || job.branch?.state || "")
            .trim()
            .toLowerCase();

          let score = matchedSkills.length * 10;

          // City match
          if (preferredCity && jobCity === preferredCity) {
            score += 5;
          }

          // State match
          if (preferredState && jobState === preferredState) {
            score += 3;
          }

          return {
            ...job,
            recommendationScore: score,
            matchedSkills,
          };
        });

        // Sort by relevance and newest date
        rankedJobs.sort((a, b) => {
          if (b.recommendationScore !== a.recommendationScore) {
            return b.recommendationScore - a.recommendationScore;
          }

          const dateA = new Date(a.createdAt).getTime() || 0;
          const dateB = new Date(b.createdAt).getTime() || 0;

          return dateB - dateA;
        });

        // Show top 3 jobs
        if (!cancelled) {
          setRecommendedJobs(rankedJobs.slice(0, 3));
        }
      } catch (error) {
        if (!cancelled) {
          setRecommendedError(
            error.response?.data?.message || "Unable to load recommended jobs.",
          );
        }
      } finally {
        if (!cancelled) {
          setRecommendedLoading(false);
        }
      }
    };

    fetchRecommendedJobs();

    return () => {
      cancelled = true;
    };
  }, [profile, profileLoading, applications, applicationLoading]);

  // ==========================================
  // DASHBOARD STATISTICS
  // ==========================================

  const shortlistedCount = applications.filter(
    (application) => String(application.status).toLowerCase() === "shortlisted",
  ).length;

  const interviewCount = null;

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      {/* WELCOME BANNER */}

      <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-[#e9edff] via-[#e6edff] to-[#cfe4ff] p-6 text-slate-900 shadow-xl shadow-indigo-200/60 sm:p-9">
        {/* Jobseeker Background Image */}
        <img
          src={jobseekerHero}
          alt="Jobseeker exploring career opportunities"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />

        {/* Content */}
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white/70 px-3 py-1.5 text-xs font-semibold text-indigo-700 backdrop-blur-sm">
            <Sparkles size={14} />
            JOBSEEKER WORKSPACE
          </span>

          <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Welcome back, {firstName}!
          </h2>

          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-700 sm:text-base">
            Manage your career, explore opportunities and move closer to your
            next professional goal.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/jobseeker/jobs"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-indigo-800"
            >
              <Search size={17} />
              Explore Jobs
              <ArrowRight size={16} />
            </Link>

            <Link
              to="/jobseeker/profile"
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-300 bg-white/70 px-5 py-3 text-sm font-bold text-indigo-800 backdrop-blur-sm transition hover:bg-white"
            >
              <UserRound size={17} />
              My Profile
            </Link>
          </div>
        </div>
      </section>

      {/* STATISTICS */}

      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Your Career Activity
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              A quick overview of your job search.
            </p>
          </div>

          <span className="rounded-full bg-blue-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-blue-600">
            Dashboard Overview
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Applications"
            value={
              applicationLoading
                ? "..."
                : applicationError
                  ? "—"
                  : applications.length
            }
            description="Total jobs you have applied for"
            icon={FileText}
            color="blue"
          />

          <StatCard
            title="Saved Jobs"
            value={savedJobsLoading ? "..." : savedJobs.length}
            description="Jobs saved for later"
            icon={Bookmark}
            color="violet"
          />

          <StatCard
            title="Shortlisted"
            value={
              applicationLoading
                ? "..."
                : applicationError
                  ? "—"
                  : shortlistedCount
            }
            description="Applications shortlisted"
            icon={UserCheck}
            color="emerald"
          />

          <StatCard
            title="Interviews"
            value={interviewCount === null ? "—" : interviewCount}
            description="Interview tracking coming soon"
            icon={CalendarDays}
            color="amber"
          />
        </div>

        <p className="mt-3 flex items-center gap-2 text-xs text-slate-400">
          <Clock3 size={13} />
          Applications, saved jobs and shortlist statistics are based on your
          account activity.
        </p>
      </section>

      {/* PROFILE AND RECENT APPLICATIONS */}

      <section className="grid items-start gap-6 xl:grid-cols-5">
        <div className="xl:col-span-3">
          <RecentApplications
            applications={applications}
            loading={applicationLoading}
            error={applicationError}
          />
        </div>

        <div className="xl:col-span-2">
          <ProfileCompletion
            profile={profile}
            loading={profileLoading}
            error={profileError}
          />
        </div>
      </section>

      {/* RECOMMENDED JOBS */}

      <RecommendedJobs
        jobs={recommendedJobs}
        loading={recommendedLoading}
        error={recommendedError}
      />

      {/* QUICK ACTIONS */}

      <section>
        <div className="mb-4">
          <h3 className="text-lg font-bold text-slate-900">Quick Actions</h3>

          <p className="mt-1 text-xs text-slate-500">
            Jump straight to what you want to do.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <QuickAction
            title="Find Jobs"
            description="Explore jobs matching your interests."
            icon={Search}
            link="/jobseeker/jobs"
            color="bg-blue-50 text-blue-600"
          />

          <QuickAction
            title="My Profile"
            description="Update your skills and experience."
            icon={UserRound}
            link="/jobseeker/profile"
            color="bg-violet-50 text-violet-600"
          />

          <QuickAction
            title="Explore Companies"
            description="Discover companies and their openings."
            icon={Building2}
            link="/jobseeker/companies"
            color="bg-emerald-50 text-emerald-600"
          />
        </div>
      </section>

      {/* FOOTER */}

      <div className="border-t border-slate-200 pt-5 text-center">
        <p className="text-xs text-slate-400">
          Your career journey starts with the next opportunity.
        </p>
      </div>
    </div>
  );
}

export default JobseekerDashboard;
