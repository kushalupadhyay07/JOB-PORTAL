import { BadgeCheck, Building2, ExternalLink, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

// Generate initials from company name
function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();
}

function CompanyShowcase({ companies = [], loading = false }) {
  return (
    <section id="companies" className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mb-10 text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-brand-600">
            Explore Companies
          </p>

          <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Discover Verified Companies
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
            Explore companies, learn about their work and discover opportunities
            to grow your career.
          </p>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-52 animate-pulse rounded-2xl border border-slate-200 bg-slate-50"
              />
            ))}
          </div>
        ) : companies.length > 0 ? (
          /* Company Cards */
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {companies.map((company) => (
              <article
                key={company._id}
                className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-xl hover:shadow-blue-900/5"
              >
                {/* Logo and Verified Badge */}
                <div className="flex items-start justify-between">
                  <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl bg-brand-50 text-lg font-bold text-brand-600">
                    {company.logo ? (
                      <img
                        src={company.logo}
                        alt={`${company.name} logo`}
                        className="h-full w-full object-contain"
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      getInitials(company.name)
                    )}
                  </div>

                  {company.verificationStatus === "verified" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      <BadgeCheck size={14} />
                      Verified
                    </span>
                  )}
                </div>

                {/* Company Information */}
                <div className="mt-5 flex-1">
                  <h3 className="text-lg font-bold text-ink transition-colors group-hover:text-brand-600">
                    <Link
                      to={`/companies/${company._id}`}
                      className="focus:outline-none focus:text-brand-600"
                    >
                      {company.name}
                    </Link>
                  </h3>

                  <p className="mt-2 text-sm font-medium text-brand-600">
                    {company.industry || "Industry not specified"}
                  </p>

                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
                    {company.description || "No company description available."}
                  </p>
                </div>

                {/* Company Footer */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <Building2 size={16} />
                    {company.companySize || "Size not specified"}
                  </div>

                  <div className="flex items-center gap-4">
                    {company.website && (
                      <a
                        href={company.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 transition-colors hover:text-brand-600"
                      >
                        Website
                        <ExternalLink size={14} />
                      </a>
                    )}

                    <Link
                      to={`/companies/${company._id}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 transition-colors hover:text-brand-700"
                    >
                      View Company
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
            <Building2 size={36} className="mx-auto text-slate-400" />

            <h3 className="mt-4 font-semibold text-ink">
              No companies available
            </h3>

            <p className="mt-2 text-sm text-muted">
              Verified companies will appear here.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default CompanyShowcase;
