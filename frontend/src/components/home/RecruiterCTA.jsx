import {
  Building2,
  BriefcaseBusiness,
  Users,
  CalendarCheck,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

const recruiterBenefits = [
  {
    icon: BriefcaseBusiness,
    title: "Manage Job Openings",
    description: "Create, update and manage your job listings.",
  },
  {
    icon: Users,
    title: "Review Applicants",
    description: "View applications and shortlist suitable candidates.",
  },
  {
    icon: CalendarCheck,
    title: "Schedule Interviews",
    description: "Organize interviews and manage candidate progress.",
  },
];

function RecruiterCTA() {
  return (
    <section
      id="employers"
      className="relative isolate overflow-hidden bg-gradient-to-br from-[#102F5F] via-[#16447F] to-[#1E40AF] py-16 sm:py-20"
    >
      {/* Decorative Background */}
      <div className="pointer-events-none absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full bg-blue-400/20 blur-3xl" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          {/* Main Content */}
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-300/30 bg-white/10 px-4 py-2">
              <Building2 size={16} className="text-blue-200" />

              <span className="text-xs font-bold uppercase tracking-widest text-blue-100">
                For Employers
              </span>
            </div>

            <h2 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
              Looking to Hire
              <span className="block text-blue-300">Great Talent?</span>
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-relaxed text-blue-100 sm:text-base">
              Connect with skilled professionals, manage job applications and
              build your dream team with JobPortal.
            </p>

            {/* Benefits */}
            <div className="mt-8 space-y-4">
              {recruiterBenefits.map((benefit) => {
                const Icon = benefit.icon;

                return (
                  <div key={benefit.title} className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-blue-200">
                      <Icon size={21} />
                    </div>

                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        {benefit.title}
                      </h3>

                      <p className="mt-1 text-xs leading-relaxed text-blue-200 sm:text-sm">
                        {benefit.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Hiring Process Link */}
            <a
              href="/for-employers#how-it-works"
              className="mt-9 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-blue-900 transition-all hover:-translate-y-0.5 hover:bg-blue-50"
            >
              Explore For Employers
              <ArrowRight size={18} />
            </a>
          </div>

          {/* Recruiter Highlight Card */}
          <div className="relative">
            <div className="rounded-3xl border border-white/20 bg-white/10 p-6 shadow-2xl backdrop-blur-md sm:p-9">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-blue-700">
                <Building2 size={30} />
              </div>

              <h3 className="mt-7 text-2xl font-bold text-white">
                Your Hiring Journey Starts Here.
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-blue-100">
                Manage your hiring activities from one dedicated recruiter
                dashboard.
              </p>

              <div className="mt-7 space-y-4 border-t border-white/20 pt-6">
                {[
                  "Connect with your company",
                  "Manage jobs and applicants",
                  "Shortlist and reject applications",
                  "Schedule candidate interviews",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <CheckCircle2
                      size={18}
                      className="shrink-0 text-emerald-300"
                    />

                    <span className="text-sm text-white">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default RecruiterCTA;
