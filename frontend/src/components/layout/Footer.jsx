import {
  BriefcaseBusiness,
  ArrowUpRight,
  Search,
  Building2,
  Users,
  GraduationCap,
} from "lucide-react";

import { Link } from "react-router-dom";
import { BRAND } from "../../config/brand";

const footerGroups = [
  {
    title: "For Jobseekers",
    links: [
      { label: "Find Jobs", to: "/jobs" },
      { label: "Explore Companies", to: "/companies" },
      { label: "How It Works", href: "/#how-it-works" },
    ],
  },
  {
    title: "For Employers",
    links: [
      { label: "Start Hiring", href: "/login" },
      { label: "Hiring Process", href: "/for-employers" },
    ],
  },
  {
    title: "Explore Opportunities",
    links: [
      { label: "Latest Jobs", to: "/jobs" },
      {
        label: "Full-time Jobs",
        to: "/jobs?jobType=full-time&page=1",
      },
      {
        label: "Internships",
        to: "/jobs?jobType=internship&page=1",
      },
    ],
  },
];

const quickHighlights = [
  {
    icon: Search,
    text: "Discover opportunities",
  },
  {
    icon: Building2,
    text: "Explore verified companies",
  },
  {
    icon: Users,
    text: "Connect with employers",
  },
];

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative w-full overflow-hidden bg-[#0B1F3A] text-white">
      {/* Decorative Background */}
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-5 py-14 sm:px-6 sm:py-16 lg:px-8">
        {/* Main Footer */}
        <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          {/* Brand Section */}
          <div className="max-w-sm">
            <Link
              to="/"
              aria-label={`${BRAND.name} homepage`}
              className="inline-flex items-center gap-3"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 shadow-lg shadow-blue-500/20">
                <BriefcaseBusiness size={25} className="text-white" />
              </div>

              <span className="text-2xl font-extrabold tracking-tight">
                {BRAND.name}
              </span>
            </Link>

            <h3 className="mt-7 text-lg font-semibold leading-relaxed text-white">
              {BRAND.tagline}
            </h3>

            <p className="mt-4 text-sm leading-7 text-slate-400">
              {BRAND.description}
            </p>

            {/* Quick Highlights */}
            <div className="mt-7 space-y-3">
              {quickHighlights.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.text}
                    className="flex items-center gap-3 text-sm text-slate-300"
                  >
                    <Icon size={16} className="shrink-0 text-blue-400" />

                    <span>{item.text}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Navigation Groups */}
          {footerGroups.map((group) => (
            <div key={group.title}>
              <h3 className="text-sm font-bold tracking-wide text-white">
                {group.title}
              </h3>

              <div className="mt-6 h-0.5 w-8 rounded-full bg-brand-500" />

              <ul className="mt-6 space-y-4">
                {group.links.map((link) => (
                  <li key={link.label}>
                    {link.to ? (
                      <Link
                        to={link.to}
                        className="group inline-flex items-center gap-2 text-sm text-slate-400 transition-colors duration-200 hover:text-white"
                      >
                        {link.label}

                        <ArrowUpRight
                          size={14}
                          className="opacity-0 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                        />
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        className="group inline-flex items-center gap-2 text-sm text-slate-400 transition-colors duration-200 hover:text-white"
                      >
                        {link.label}

                        <ArrowUpRight
                          size={14}
                          className="opacity-0 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                        />
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Footer */}
        <div className="mt-14 border-t border-white/10 pt-7">
          <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
            <p className="text-xs leading-relaxed text-slate-400">
              © {currentYear} {BRAND.name}. {BRAND.copyright}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-400">
              <GraduationCap size={16} className="text-blue-400" />

              <span>Connecting talent with opportunities.</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
