import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building2,
  MapPin,
  Plus,
  RefreshCw,
  ArrowRight,
  MapPinned,
  AlertCircle,
} from "lucide-react";

import { getMyRecruiterProfile } from "../../services/recruiterService";
import { getCompanyBranches } from "../../services/companyService";

function BranchesPage() {
  const navigate = useNavigate();

  const [company, setCompany] = useState(null);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadBranches = async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      else setRefreshing(true);

      setError("");

      const profileResponse = await getMyRecruiterProfile();
      const recruiterProfile = profileResponse.profile;

      const associatedCompany = recruiterProfile?.company;

      setCompany(associatedCompany || null);

      if (!associatedCompany?._id) {
        setBranches([]);
        return;
      }

      const branchResponse = await getCompanyBranches(associatedCompany._id);

      setBranches(branchResponse.branches || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load branches. Please try again.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadBranches();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />
          <p className="mt-4 text-sm text-gray-500">Loading branches...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Branches</h1>
          <p className="mt-1 text-sm text-gray-500">
            View and manage the branches associated with your company.
          </p>
        </div>

        {company && (
          <button
            onClick={() => navigate("/recruiter/branch-requests")}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Register New Branch
          </button>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <AlertCircle className="mt-0.5 text-red-600" size={20} />
          <div className="flex-1">
            <p className="text-sm font-medium text-red-800">{error}</p>
          </div>
          <button
            onClick={() => loadBranches()}
            className="text-sm font-semibold text-red-700 hover:underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Company Not Associated */}
      {!company && (
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm sm:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50">
            <Building2 size={30} className="text-blue-600" />
          </div>

          <h2 className="mt-5 text-xl font-bold text-gray-900">
            No Company Associated
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
            You need to associate your recruiter account with a company before
            you can view its branches or register a new branch.
          </p>

          <button
            onClick={() => navigate("/recruiter/company")}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Go to Company
            <ArrowRight size={17} />
          </button>
        </div>
      )}

      {/* Associated Company */}
      {company && (
        <>
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50">
                {company.logo ? (
                  <img
                    src={company.logo}
                    alt={company.name}
                    className="h-full w-full rounded-xl object-cover"
                  />
                ) : (
                  <Building2 size={24} className="text-blue-600" />
                )}
              </div>

              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                  Associated Company
                </p>
                <h2 className="truncate text-lg font-bold text-gray-900">
                  {company.name}
                </h2>
              </div>
            </div>
          </div>

          {/* Branch Summary */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Available Branches</p>
                  <p className="mt-2 text-3xl font-bold text-gray-900">
                    {branches.length}
                  </p>
                </div>
                <div className="rounded-xl bg-blue-50 p-3">
                  <MapPinned className="text-blue-600" size={24} />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Company</p>
                  <p className="mt-2 truncate text-lg font-bold text-gray-900">
                    {company.name}
                  </p>
                </div>
                <div className="rounded-xl bg-indigo-50 p-3">
                  <Building2 className="text-indigo-600" size={24} />
                </div>
              </div>
            </div>
          </div>

          {/* Branch List Header */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Available Locations
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Verified and active branches of your company.
              </p>
            </div>

            <button
              onClick={() => loadBranches(false)}
              disabled={refreshing}
              title="Refresh branches"
              className="rounded-lg border border-gray-200 p-2.5 text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                size={18}
                className={refreshing ? "animate-spin" : ""}
              />
            </button>
          </div>

          {/* Empty State */}
          {branches.length === 0 && !error && (
            <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-gray-100">
                <MapPin size={26} className="text-gray-500" />
              </div>

              <h3 className="mt-4 font-semibold text-gray-900">
                No Branches Available
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
                Your company does not have any verified active branches yet. You
                can submit a request to register a new branch.
              </p>

              <button
                onClick={() => navigate("/recruiter/branch-requests")}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Plus size={17} />
                Register New Branch
              </button>
            </div>
          )}

          {/* Branch Cards */}
          {branches.length > 0 && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {branches.map((branch) => (
                <div
                  key={branch._id}
                  className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="rounded-xl bg-blue-50 p-3">
                        <MapPin size={22} className="text-blue-600" />
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-bold text-gray-900">
                          {branch.name}
                        </h3>
                        <p className="mt-1 text-xs text-gray-500">
                          {company.name}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                      Active
                    </span>
                  </div>

                  <div className="mt-5 space-y-2 border-t border-gray-100 pt-4 text-sm text-gray-600">
                    {branch.address && <p>{branch.address}</p>}

                    <p>
                      {[branch.city, branch.state, branch.country]
                        .filter(Boolean)
                        .join(", ") || "Location not available"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default BranchesPage;
