import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import HeroSection from "../../components/home/HeroSection";
import CompanyShowcase from "../../components/home/CompanyShowcase";
import LatestJobs from "../../components/home/LatestJobs";
import HowItWorks from "../../components/home/HowItWorks";
import RecruiterCTA from "../../components/home/RecruiterCTA";

import { getJobs } from "../../services/jobService";
import { getCompanies } from "../../services/companyService";

function HomePage() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);

  const [loading, setLoading] = useState(true);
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
          err.response?.data?.message || "Unable to load homepage data.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  // Navigate to Jobs Page with search filters
  const handleSearch = ({ search, city }) => {
    const params = new URLSearchParams();

    if (search) {
      params.set("search", search);
    }

    if (city) {
      params.set("city", city);
    }

    params.set("page", "1");

    navigate({
      pathname: "/jobs",
      search: `?${params.toString()}`,
    });
  };

  return (
    <>
      {/* Hero Section */}
      <HeroSection onSearch={handleSearch} />

      {/* API Error */}
      {error && (
        <div className="mx-auto max-w-7xl px-4 pt-6">
          <p className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
            {error}
          </p>
        </div>
      )}

      {/* Verified Companies */}
      <CompanyShowcase companies={companies} loading={loading} />

      {/* Latest Jobs */}
      <LatestJobs jobs={jobs} loading={loading} />

      {/* How It Works */}
      <HowItWorks />

      {/* Recruiter Section */}
      <RecruiterCTA />
    </>
  );
}

export default HomePage;
