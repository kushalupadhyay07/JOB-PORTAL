import { useState } from "react";

import {
  Search,
  MapPin,
  ArrowRight,
  Building2,
  Zap,
  TrendingUp,
} from "lucide-react";

import heroImage from "../../assets/hero-home.png";
import mobileHeroImage from "../../assets/hero-home-mobile.png";

import Button from "../common/Button";
  
function HeroSection({ onSearch, isSearching = false }) {
  const [keyword, setKeyword] = useState("");
  const [city, setCity] = useState("");

  // Handle job search form submission
  const handleSubmit = (event) => {
    event.preventDefault();

    onSearch?.({
      search: keyword.trim(),
      city: city.trim(),
    });
  };

  return (
    <section className="relative isolate overflow-hidden bg-[#F0F5FF]">
      {/* Responsive Background Images */}
      <div className="absolute inset-0 -z-10">
        <picture className="absolute inset-0 block">
          {/* Mobile Image */}
          <source media="(max-width: 767px)" srcSet={mobileHeroImage} />

          {/* Desktop and Tablet Image */}
          <img
            src={heroImage}
            alt=""
            className="h-full w-full object-cover object-center brightness-[0.78] contrast-[1.10] saturate-[1.10]"
          />
        </picture>

        {/* Mobile Background Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/90 via-white/55 to-black/10 md:hidden" />

        {/* Desktop Background Overlay */}
        <div className="absolute inset-0 hidden bg-gradient-to-r from-white/95 via-white/30 to-transparent md:block" />
      </div>

      {/* Main Hero Content */}
      <div className="mx-auto grid min-h-[780px] max-w-7xl grid-cols-1 items-center px-4 py-12 sm:min-h-[720px] sm:px-6 md:min-h-[650px] md:py-16 lg:grid-cols-2 lg:px-8">
        <div className="relative z-10 w-full max-w-2xl">
          {/* Heading and Description */}
          <div>
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-brand-600 sm:text-sm">
              Discover Your Potential
            </p>

            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-ink sm:text-5xl lg:text-6xl">
              Your Next
              <span className="block text-brand-600">Career Opportunity</span>
              Starts Here.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Explore top job opportunities, connect with verified companies and
              take the next step towards your dream career.
            </p>
          </div>

          {/* Job Search Form */}
          <form
            onSubmit={handleSubmit}
            className="mt-8 flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl shadow-blue-900/10 sm:mt-9 lg:flex-row lg:items-center"
          >
            {/* Job Title / Skills Search */}
            <div className="flex min-w-0 flex-1 items-center gap-3 px-2">
              <Search size={21} className="shrink-0 text-slate-400" />

              <input
                type="search"
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="Job title, skills or company"
                aria-label="Search jobs by title, skills or company"
                className="w-full min-w-0 bg-transparent py-3 text-sm text-ink outline-none placeholder:text-slate-400"
              />
            </div>

            {/* Location Search */}
            <div className="flex min-w-0 flex-1 items-center gap-3 border-t border-slate-200 px-2 lg:border-l lg:border-t-0">
              <MapPin size={21} className="shrink-0 text-slate-400" />

              <input
                type="text"
                value={city}
                onChange={(event) => setCity(event.target.value)}
                placeholder="City or location"
                aria-label="Search jobs by city"
                className="w-full min-w-0 bg-transparent py-3 text-sm text-ink outline-none placeholder:text-slate-400"
              />
            </div>

            {/* Search Button */}
            <Button
              type="submit"
              size="lg"
              disabled={isSearching}
              className="h-12 shrink-0 whitespace-nowrap px-6"
            >
              {isSearching ? "Searching..." : "Find Jobs"}

              {!isSearching && <ArrowRight size={18} className="ml-2" />}
            </Button>
          </form>

          {/* Hero Highlights */}
          <div className="mt-8 grid max-w-xl grid-cols-3 divide-x divide-blue-200 sm:mt-9">
            {/* Highlight 1 */}
            <div className="flex flex-col items-center px-2 text-center sm:items-start sm:text-left">
              <Building2 className="mb-2 text-brand-600" size={27} />

              <h3 className="text-xs font-bold text-ink sm:text-sm">
                Top Companies
              </h3>

              <p className="mt-1 text-[11px] text-slate-500 sm:text-xs">
                Explore verified companies
              </p>
            </div>

            {/* Highlight 2 */}
            <div className="flex flex-col items-center px-2 text-center">
              <Zap className="mb-2 text-brand-600" size={27} />

              <h3 className="text-xs font-bold text-ink sm:text-sm">
                Easy Apply
              </h3>

              <p className="mt-1 text-[11px] text-slate-500 sm:text-xs">
                Apply for opportunities
              </p>
            </div>

            {/* Highlight 3 */}
            <div className="flex flex-col items-center px-2 text-center sm:items-end sm:text-right">
              <TrendingUp className="mb-2 text-brand-600" size={27} />

              <h3 className="text-xs font-bold text-ink sm:text-sm">
                Career Growth
              </h3>

              <p className="mt-1 text-[11px] text-slate-500 sm:text-xs">
                Take the next step
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
