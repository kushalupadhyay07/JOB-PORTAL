import { Link } from "react-router-dom";
import {
  ArrowRight,
  BriefcaseBusiness,
  Users,
  ChartNoAxesCombined,
  ShieldCheck,
  ClipboardList,
  UserCheck,
  Building2,
  CheckCircle2,
  Clock3,
  Target,
} from "lucide-react";

import { BRAND } from "../../config/brand";

import heroImage from "../../assets/employer/employer-hero.png";
import heroMobileImage from "../../assets/employer/employer-hero-mobile.png";
import benefitsImage from "../../assets/employer/employer-benefits.png";
import dashboardImage from "../../assets/employer/employer-dashboard.png";
import ctaImage from "../../assets/employer/employer-cta.png";

const benefits = [
  {
    icon: Users,
    title: "Connect with Talent",
    description:
      "Reach candidates with different skills, backgrounds and experience levels.",
  },
  {
    icon: BriefcaseBusiness,
    title: "Manage Job Openings",
    description: "Create and manage your hiring opportunities from one place.",
  },
  {
    icon: ClipboardList,
    title: "Review Applications",
    description:
      "Keep candidate applications organised and review them with ease.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Stay in Control",
    description:
      "Keep track of your hiring activity and make informed decisions.",
  },
];

const hiringSteps = [
  {
    number: "01",
    icon: UserCheck,
    title: "Create Your Account",
    description: "Register as a recruiter and set up your hiring account.",
  },
  {
    number: "02",
    icon: Building2,
    title: "Connect Your Organisation",
    description: "Select your organisation and provide the required details.",
  },
  {
    number: "03",
    icon: ShieldCheck,
    title: "Complete Verification",
    description:
      "Your organisation association is reviewed and approved by our admin team.",
  },
  {
    number: "04",
    icon: BriefcaseBusiness,
    title: "Start Hiring",
    description:
      "Once approved, publish job openings and start managing applications.",
  },
];

const dashboardFeatures = [
  "Create and manage job openings",
  "Review candidate applications",
  "Shortlist suitable candidates",
  "Track application progress",
];

const faqs = [
  {
    question: "How do I get started as a recruiter?",
    answer:
      "Create an account and select the recruiter role during registration. You can then connect your organisation.",
  },
  {
    question: "Can I post jobs immediately after registration?",
    answer:
      "Your organisation association must first be approved. Once it is approved, you can start publishing job openings.",
  },
  {
    question: "Can I manage multiple job openings?",
    answer:
      "Yes. Your recruiter workspace is designed to help you manage your job openings and review their applications.",
  },
  {
    question: "Is this platform suitable for different types of businesses?",
    answer:
      "The platform is designed for organisations of different sizes looking to connect with students and experienced professionals.",
  },
];

function SectionLabel({ children }) {
  return (
    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
      <span className="h-2 w-2 rounded-full bg-blue-600" />
      {children}
    </div>
  );
}

function ForEmployersPage() {
  return (
    <div className="overflow-hidden bg-white text-slate-900">
      {/* HERO SECTION */}
      <section className="relative isolate min-h-[760px] overflow-hidden bg-[#061936] sm:min-h-[680px] lg:min-h-[690px]">
        {/* Responsive Background Images */}
        <picture className="absolute inset-0 -z-20">
          <source media="(max-width: 767px)" srcSet={heroMobileImage} />

          <img
            src={heroImage}
            alt="Recruiter and candidate discussing a job opportunity"
            className="h-full w-full object-cover object-center"
          />
        </picture>

        {/* Background Overlay */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#061936]/90 via-[#061936]/75 to-[#061936]/80 md:bg-gradient-to-r md:from-[#061936]/95 md:via-[#061936]/75 md:to-transparent" />

        <div className="mx-auto flex min-h-[760px] max-w-7xl items-center px-5 py-20 sm:min-h-[680px] sm:px-8 lg:min-h-[690px] lg:px-10">
          <div className="max-w-2xl text-white">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-300/30 bg-blue-500/15 px-4 py-2 text-sm font-medium text-blue-100 backdrop-blur">
              <BriefcaseBusiness size={17} />
              For Employers
            </div>

            <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Find the right talent.
              <span className="mt-2 block text-blue-400">
                Build a stronger team.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-blue-50/90 sm:mt-7 sm:text-lg">
              Discover skilled professionals, manage job openings and simplify
              your hiring journey with {BRAND.name}.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:gap-4">
              <Link
                to="/signup"
                className="inline-flex items-center justify-center gap-3 rounded-xl bg-blue-600 px-7 py-4 font-semibold text-white shadow-lg shadow-blue-950/30 transition hover:-translate-y-1 hover:bg-blue-500"
              >
                Start Hiring Today
                <ArrowRight size={19} />
              </Link>

              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/35 bg-white/10 px-7 py-4 font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                Explore How It Works
              </a>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-5 border-t border-white/15 pt-7 sm:mt-12">
              <div className="flex items-center gap-3">
                <Users className="shrink-0 text-blue-400" size={23} />
                <span className="text-sm font-medium text-blue-50">
                  Connect with Talent
                </span>
              </div>

              <div className="flex items-center gap-3">
                <ShieldCheck className="shrink-0 text-blue-400" size={23} />
                <span className="text-sm font-medium text-blue-50">
                  Verified Hiring
                </span>
              </div>

              <div className="flex items-center gap-3">
                <ChartNoAxesCombined
                  className="shrink-0 text-blue-400"
                  size={23}
                />
                <span className="text-sm font-medium text-blue-50">
                  Organised Hiring
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-blue-600 via-cyan-400 to-transparent" />
      </section>

      {/* BENEFITS SECTION */}
      <section className="bg-white px-6 py-20 lg:px-10 lg:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
          <div>
            <SectionLabel>Why Choose Us?</SectionLabel>

            <h2 className="max-w-xl text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Everything you need to move hiring forward.
            </h2>

            <p className="mt-5 max-w-xl leading-8 text-slate-600">
              Spend less time managing scattered hiring activities and more time
              finding people who can make a difference.
            </p>

            <div className="mt-9 grid gap-5 sm:grid-cols-2">
              {benefits.map((benefit) => {
                const Icon = benefit.icon;

                return (
                  <div
                    key={benefit.title}
                    className="rounded-2xl border border-slate-100 bg-slate-50 p-5 transition hover:-translate-y-1 hover:border-blue-200 hover:bg-blue-50/50 hover:shadow-lg hover:shadow-blue-900/5"
                  >
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                      <Icon size={23} />
                    </div>

                    <h3 className="font-bold text-slate-900">
                      {benefit.title}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {benefit.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 rounded-[2rem] bg-blue-100/70 blur-2xl" />

            <img
              src={benefitsImage}
              alt="Recruiter reviewing a candidate's application"
              className="relative h-[340px] w-full rounded-3xl object-cover shadow-2xl sm:h-[480px]"
              loading="lazy"
            />

            <div className="absolute -bottom-6 left-5 right-5 rounded-2xl border border-white/70 bg-white/95 p-5 shadow-xl backdrop-blur sm:left-8 sm:right-8">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
                  <Target size={24} />
                </div>

                <div>
                  <h3 className="font-bold text-slate-900">
                    Focus on the right candidates
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Keep your hiring process organised and clear.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section
        id="how-it-works"
        className="scroll-mt-24 bg-slate-50 px-6 py-20 lg:px-10 lg:py-28"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <SectionLabel>Simple Hiring Process</SectionLabel>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              Your hiring journey, made simple.
            </h2>

            <p className="mt-5 leading-8 text-slate-600">
              Get started with a clear process designed to help you move from
              registration to hiring.
            </p>
          </div>

          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {hiringSteps.map((step, index) => {
              const Icon = step.icon;

              return (
                <div
                  key={step.number}
                  className="relative rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-2 hover:shadow-xl hover:shadow-blue-900/5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-4xl font-bold text-blue-100">
                      {step.number}
                    </span>

                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
                      <Icon size={25} />
                    </div>
                  </div>

                  <h3 className="mt-7 text-lg font-bold text-slate-900">
                    {step.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {step.description}
                  </p>

                  {index !== hiringSteps.length - 1 && (
                    <div className="absolute -right-4 top-1/2 z-10 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-blue-600 lg:flex">
                      <ArrowRight size={16} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mx-auto mt-10 flex max-w-3xl items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-5 text-sm leading-6 text-blue-900">
            <ShieldCheck className="mt-0.5 shrink-0 text-blue-600" size={21} />
            <p>
              <strong>Verification matters:</strong> Your organisation
              association must be approved before you can publish job openings.
            </p>
          </div>
        </div>
      </section>

      {/* RECRUITER DASHBOARD SECTION */}
      <section className="bg-white px-6 py-20 lg:px-10 lg:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
          <div className="relative order-2 lg:order-1">
            <div className="absolute -inset-4 rounded-[2rem] bg-blue-100/70 blur-2xl" />

            <img
              src={dashboardImage}
              alt="Recruiter managing applications through a laptop dashboard"
              className="relative h-[320px] w-full rounded-3xl object-cover shadow-2xl sm:h-[470px]"
              loading="lazy"
            />

            <div className="absolute right-5 top-5 rounded-xl border border-white/50 bg-white/95 px-4 py-3 shadow-lg backdrop-blur">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
                <CheckCircle2 size={18} />
                Organised Workspace
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <SectionLabel>Your Recruiter Workspace</SectionLabel>

            <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Take control of your hiring process.
            </h2>

            <p className="mt-5 leading-8 text-slate-600">
              Manage your hiring activities through a dedicated recruiter
              workspace. Keep job openings and candidate applications organised
              in one place.
            </p>

            <div className="mt-8 space-y-5">
              {dashboardFeatures.map((feature) => (
                <div key={feature} className="flex items-center gap-3">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <CheckCircle2 size={17} />
                  </div>

                  <span className="font-medium text-slate-700">{feature}</span>
                </div>
              ))}
            </div>

            <Link
              to="/signup"
              className="mt-9 inline-flex items-center gap-3 rounded-xl bg-blue-600 px-7 py-4 font-semibold text-white transition hover:-translate-y-1 hover:bg-blue-700"
            >
              Create Recruiter Account
              <ArrowRight size={19} />
            </Link>
          </div>
        </div>
      </section>

      {/* WHO CAN USE THE PLATFORM */}
      <section className="border-y border-slate-100 bg-slate-50 px-6 py-16 lg:px-10">
        <div className="mx-auto max-w-7xl text-center">
          <h2 className="text-2xl font-bold sm:text-3xl">
            Built for teams at every stage of growth.
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-slate-600">
            Whether you are building your first team or growing an established
            workforce, make your next hiring journey count.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-4">
            {[
              "Startups",
              "Growing Businesses",
              "Established Organisations",
              "Hiring Teams",
            ].map((item) => (
              <div
                key={item}
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm"
              >
                <CheckCircle2 size={17} className="text-blue-600" />
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="bg-white px-6 py-20 lg:px-10 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <SectionLabel>Need to Know</SectionLabel>

            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Frequently asked questions.
            </h2>

            <p className="mt-5 leading-8 text-slate-600">
              Have questions about getting started? Here are a few things you
              should know before beginning your hiring journey.
            </p>

            <Link
              to="/signup"
              className="mt-7 inline-flex items-center gap-2 font-semibold text-blue-700 hover:text-blue-800"
            >
              Get Started
              <ArrowRight size={18} />
            </Link>
          </div>

          <div className="space-y-4">
            {faqs.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-2xl border border-slate-200 bg-white p-5 transition open:border-blue-200 open:bg-blue-50/40"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-slate-900">
                  {faq.question}

                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700 transition group-open:rotate-180">
                    <ArrowRight size={16} className="rotate-90" />
                  </span>
                </summary>

                <p className="mt-4 border-t border-slate-200 pt-4 text-sm leading-7 text-slate-600">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative isolate overflow-hidden bg-[#061936] px-6 py-24 lg:px-10 lg:py-32">
        <img
          src={ctaImage}
          alt="Modern corporate building at dusk"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
          loading="lazy"
        />

        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#061936]/95 via-[#061936]/85 to-[#061936]/55" />

        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl text-white">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-300/30 bg-blue-500/15 px-4 py-2 text-sm font-medium text-blue-100">
              <Clock3 size={17} />
              Your Next Chapter Starts Here
            </div>

            <h2 className="text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
              Ready to find your next great hire?
            </h2>

            <p className="mt-6 max-w-xl text-base leading-8 text-blue-50/85 sm:text-lg">
              Build your team with confidence. Create your recruiter account and
              take the first step towards a more organised hiring process.
            </p>

            <Link
              to="/signup"
              className="mt-9 inline-flex items-center gap-3 rounded-xl bg-blue-600 px-7 py-4 font-semibold text-white shadow-lg shadow-black/20 transition hover:-translate-y-1 hover:bg-blue-500"
            >
              Start Hiring Today
              <ArrowRight size={19} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default ForEmployersPage;
