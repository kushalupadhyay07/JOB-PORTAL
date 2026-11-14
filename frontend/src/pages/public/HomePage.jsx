
import { useEffect, useState } from "react";

import HeroSection from "../../components/home/HeroSection";
import CompanyShowcase from "../../components/home/CompanyShowcase";
import LatestJobs from "../../components/home/LatestJobs";
import HowItWorks from "../../components/home/HowItWorks";
import RecruiterCTA from "../../components/home/RecruiterCTA";

import { getJobs } from "../../services/jobService";
import { getCompanies } from "../../services/companyService";

function HomePage() {
  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);

  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  // Fetch initial homepage data
  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        setLoading(true);
        setError("");

        const [jobData, companyData] = await Promise.all([
          getJobs({ page: 1, limit: 6 }),
          getCompanies({ page: 1, limit: 8 }),
        ]);

        setJobs(jobData.jobs || []);
        setCompanies(companyData.companies || []);

      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load homepage data."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  // Search jobs
  const handleSearch = async ({ search, city }) => {
    try {
      setSearching(true);
      setError("");

      const params = {
        page: 1,
        limit: 6,
      };

      if (search) params.search = search;
      if (city) params.city = city;

      const data = await getJobs(params);

      setJobs(data.jobs || []);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to search jobs."
      );
    } finally {
      setSearching(false);
    }
  };

  return (
    <>
     

      <main>

        {/* Hero Section */}
        <HeroSection
          onSearch={handleSearch}
          isSearching={searching}
        />

        {/* API Error */}
        {error && (
          <div className="mx-auto max-w-7xl px-4 pt-6">
            <p className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
              {error}
            </p>
          </div>
        )}

        {/* Verified Companies */}
        <CompanyShowcase
          companies={companies}
          loading={loading}
        />

        {/* Latest Jobs */}
        <LatestJobs
          jobs={jobs}
          loading={loading || searching}
        />

        {/* How It Works */}
        <HowItWorks />

        {/* Recruiter Section */}
        <RecruiterCTA />

      </main>

    </>
  );
}

export default HomePage;
