
import {
  UserRoundPlus,
  Search,
  Send,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Create Your Profile",
    description:
      "Sign up, complete your professional profile and add your resume to showcase your skills.",
    icon: UserRoundPlus,
    color: "bg-indigo-50 text-indigo-600",
    highlights: [
      "Create your account",
      "Complete your profile",
      "Upload your resume",
    ],
  },
  {
    number: "02",
    title: "Discover Opportunities",
    description:
      "Explore jobs from verified companies and find opportunities that match your skills.",
    icon: Search,
    color: "bg-sky-50 text-sky-600",
    highlights: [
      "Search relevant jobs",
      "Explore verified companies",
      "Find suitable opportunities",
    ],
  },
  {
    number: "03",
    title: "Apply & Track",
    description:
      "Apply for jobs and keep track of your application progress from your dashboard.",
    icon: Send,
    color: "bg-emerald-50 text-emerald-600",
    highlights: [
      "Submit applications",
      "Track application status",
      "Stay updated with notifications",
    ],
  },
];

function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="relative overflow-hidden bg-gradient-to-br from-white via-[#F5F8FF] to-[#EEF4FF] py-16 sm:py-20"
    >
      {/* Decorative Background */}
      <div className="pointer-events-none absolute -right-24 top-10 h-64 w-64 rounded-full bg-blue-200/20 blur-3xl" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* Section Heading */}
        <div className="mx-auto mb-14 max-w-2xl text-center">

          <span className="inline-flex rounded-full bg-brand-50 px-4 py-2 text-xs font-bold uppercase tracking-widest text-brand-600">
            Your Career Journey
          </span>

          <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl lg:text-5xl">
            Finding Your Dream Job
            <span className="block text-brand-600">
              Made Simple.
            </span>
          </h2>

          <p className="mt-5 text-sm leading-relaxed text-muted sm:text-base">
            Start your career journey with a simple process.
            Discover opportunities, connect with companies
            and take the next step towards your goals.
          </p>

        </div>

        {/* Steps */}
        <div className="grid gap-6 md:grid-cols-3">

          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <article
                key={step.number}
                className="group relative rounded-2xl border border-blue-100/80 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-brand-200 hover:shadow-xl hover:shadow-blue-900/10 sm:p-8"
              >

                {/* Number and Icon */}
                <div className="flex items-center justify-between">

                  <span className="text-4xl font-extrabold text-slate-100 transition-colors group-hover:text-brand-100">
                    {step.number}
                  </span>

                  <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${step.color}`}>
                    <Icon size={27} />
                  </div>

                </div>

                {/* Content */}
                <h3 className="mt-6 text-xl font-bold text-ink">
                  {step.title}
                </h3>

                <p className="mt-3 min-h-[72px] text-sm leading-relaxed text-muted">
                  {step.description}
                </p>

                {/* Highlights */}
                <div className="mt-6 space-y-3 border-t border-slate-100 pt-5">

                  {step.highlights.map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-2.5"
                    >
                      <CheckCircle2
                        size={16}
                        className="shrink-0 text-emerald-500"
                      />

                      <span className="text-sm text-slate-600">
                        {item}
                      </span>

                    </div>
                  ))}

                </div>

              </article>
            );
          })}

        </div>

        {/* Bottom CTA */}
        <div className="mt-12 text-center">

          <a
            href="#jobs"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-600/20 transition-all hover:bg-brand-700 hover:shadow-xl"
          >
            Explore Latest Jobs
            <ArrowRight size={18} />
          </a>

        </div>

      </div>
    </section>
  );
}

export default HowItWorks;
