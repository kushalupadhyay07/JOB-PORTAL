import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import {
  ArrowLeft,
  MapPin,
  LocateFixed,
  Plus,
  RefreshCw,
  Clock3,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Building2,
} from "lucide-react";

import { getMyRecruiterProfile } from "../../services/recruiterService";
import {
  getMyBranchRequests,
  createBranchRequest,
} from "../../services/branchRequestService";

import "leaflet/dist/leaflet.css";

// Fix default Leaflet marker icons in Vite
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const defaultPosition = [28.6139, 77.209];

const initialForm = {
  name: "",
  address: "",
  city: "",
  state: "",
  country: "India",
};

function LocationMarker({ position, setPosition }) {
  useMapEvents({
    click(event) {
      setPosition([event.latlng.lat, event.latlng.lng]);
    },
  });

  return position ? <Marker position={position} /> : null;
}

function MapViewUpdater({ position }) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.flyTo(position, 15, { duration: 1 });
    }
  }, [position, map]);

  return null;
}

function getStatusDetails(status) {
  switch (status?.toLowerCase()) {
    case "approved":
      return {
        label: "Approved",
        className: "bg-green-50 text-green-700",
        icon: CheckCircle2,
      };

    case "rejected":
      return {
        label: "Rejected",
        className: "bg-red-50 text-red-700",
        icon: XCircle,
      };

    default:
      return {
        label: "Pending",
        className: "bg-amber-50 text-amber-700",
        icon: Clock3,
      };
  }
}

function BranchRequestsPage() {
  const navigate = useNavigate();

  const [company, setCompany] = useState(null);
  const [requests, setRequests] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(initialForm);

  const [position, setPosition] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [locationError, setLocationError] = useState("");

  const loadData = async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      else setRefreshing(true);

      setError("");

      const profileResponse = await getMyRecruiterProfile();
      const recruiterProfile = profileResponse.profile;
      const associatedCompany = recruiterProfile?.company;

      setCompany(associatedCompany || null);

      if (!associatedCompany?._id) {
        setRequests([]);
        return;
      }

      const requestResponse = await getMyBranchRequests();
      setRequests(requestResponse.requests || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load branch requests. Please try again.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleUseMyLocation = () => {
    setLocationError("");

    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (location) => {
        setPosition([location.coords.latitude, location.coords.longitude]);
      },
      () => {
        setLocationError(
          "Unable to access your location. Please allow location permission or select a point on the map.",
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      },
    );
  };

  const resetForm = () => {
    setForm(initialForm);
    setPosition(null);
    setLocationError("");
    setShowForm(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!company?._id) {
      setError("Please associate your account with a company first.");
      return;
    }

    if (!position) {
      setLocationError("Please select the branch location on the map.");
      return;
    }

    try {
      setSubmitting(true);

      const requestData = {
        company: company._id,
        name: form.name.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        country: form.country.trim(),
        geo: {
          type: "Point",
          coordinates: [position[1], position[0]],
        },
      };

      await createBranchRequest(requestData);

      setSuccess("Branch registration request submitted successfully.");
      resetForm();

      await loadData(false);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to submit branch request. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />
          <p className="mt-4 text-sm text-gray-500">
            Loading branch requests...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate("/recruiter/branches")}
              className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
              title="Back to branches"
            >
              <ArrowLeft size={19} />
            </button>

            <h1 className="text-2xl font-bold text-gray-900">
              Branch Requests
            </h1>
          </div>

          <p className="mt-1 text-sm text-gray-500">
            Register a new company branch and track your requests.
          </p>
        </div>

        {company && !showForm && (
          <button
            onClick={() => {
              setError("");
              setSuccess("");
              setShowForm(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Register New Branch
          </button>
        )}
      </div>

      {/* Alerts */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <AlertCircle size={20} className="mt-0.5 shrink-0 text-red-600" />
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4">
          <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-green-600" />
          <p className="text-sm text-green-800">{success}</p>
        </div>
      )}

      {/* No Company */}
      {!company && (
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm sm:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50">
            <Building2 size={30} className="text-blue-600" />
          </div>

          <h2 className="mt-5 text-xl font-bold text-gray-900">
            Company Association Required
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
            You need an approved company association before you can register a
            new branch.
          </p>

          <button
            onClick={() => navigate("/recruiter/company")}
            className="mt-6 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Go to Company
          </button>
        </div>
      )}

      {company && (
        <>
          {/* Company Information */}
          <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="rounded-xl bg-blue-50 p-3">
              <Building2 size={22} className="text-blue-600" />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Requesting branch for
              </p>
              <h2 className="truncate font-bold text-gray-900">
                {company.name}
              </h2>
            </div>
          </div>

          {/* New Branch Form */}
          {showForm && (
            <form
              onSubmit={handleSubmit}
              className="space-y-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    Register New Branch
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Submit branch details for Admin verification.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={resetForm}
                  className="text-sm font-medium text-gray-500 hover:text-gray-800"
                >
                  Cancel
                </button>
              </div>

              {/* Branch Details */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Branch Name *
                  </label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    placeholder="e.g. Noida Branch"
                    className="w-full rounded-lg border border-gray-300 px-3.5 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Complete Address *
                  </label>
                  <input
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    required
                    placeholder="Building, street, sector, etc."
                    className="w-full rounded-lg border border-gray-300 px-3.5 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    City *
                  </label>
                  <input
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    required
                    placeholder="City"
                    className="w-full rounded-lg border border-gray-300 px-3.5 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    State *
                  </label>
                  <input
                    name="state"
                    value={form.state}
                    onChange={handleChange}
                    required
                    placeholder="State"
                    className="w-full rounded-lg border border-gray-300 px-3.5 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Country *
                  </label>
                  <input
                    name="country"
                    value={form.country}
                    onChange={handleChange}
                    required
                    placeholder="Country"
                    className="w-full rounded-lg border border-gray-300 px-3.5 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              {/* Map */}
              <div>
                <div className="mb-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      Select Branch Location *
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                      Click anywhere on the map to place the branch marker.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleUseMyLocation}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
                  >
                    <LocateFixed size={17} />
                    Use My Location
                  </button>
                </div>

                {locationError && (
                  <p className="mb-3 text-sm text-red-600">{locationError}</p>
                )}

                <div className="h-[320px] overflow-hidden rounded-xl border border-gray-200">
                  <MapContainer
                    center={defaultPosition}
                    zoom={5}
                    scrollWheelZoom
                    className="h-full w-full"
                  >
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    <LocationMarker
                      position={position}
                      setPosition={setPosition}
                    />

                    <MapViewUpdater position={position} />
                  </MapContainer>
                </div>

                {position && (
                  <p className="mt-2 rounded-lg bg-green-50 px-3 py-2 text-xs text-green-700">
                    Selected coordinates: {position[0].toFixed(6)},{" "}
                    {position[1].toFixed(6)}
                  </p>
                )}
              </div>

              {/* Submit */}
              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Submitting..." : "Submit Branch Request"}
                </button>
              </div>
            </form>
          )}

          {/* Request History */}
          <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-bold text-gray-900">
                  Branch Request History
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Track the status of your submitted requests.
                </p>
              </div>

              <button
                onClick={() => loadData(false)}
                disabled={refreshing}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={refreshing ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>

            {requests.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-gray-100">
                  <MapPin size={25} className="text-gray-500" />
                </div>

                <h3 className="mt-4 font-semibold text-gray-900">
                  No Branch Requests Yet
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Your submitted branch registration requests will appear here.
                </p>

                {!showForm && (
                  <button
                    onClick={() => setShowForm(true)}
                    className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    <Plus size={17} />
                    Register New Branch
                  </button>
                )}
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {requests.map((request) => {
                  const status = getStatusDetails(request.status);
                  const StatusIcon = status.icon;

                  return (
                    <div
                      key={request._id}
                      className="p-5 transition hover:bg-gray-50/70"
                    >
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                        <div className="flex min-w-0 gap-3">
                          <div className="rounded-xl bg-blue-50 p-3">
                            <MapPin size={21} className="text-blue-600" />
                          </div>

                          <div className="min-w-0">
                            <h3 className="font-semibold text-gray-900">
                              {request.name}
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                              {[request.city, request.state, request.country]
                                .filter(Boolean)
                                .join(", ")}
                            </p>

                            {request.address && (
                              <p className="mt-1 text-sm text-gray-500">
                                {request.address}
                              </p>
                            )}
                          </div>
                        </div>

                        <span
                          className={`inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${status.className}`}
                        >
                          <StatusIcon size={14} />
                          {status.label}
                        </span>
                      </div>

                      {request.rejectionReason && (
                        <div className="mt-4 rounded-lg border border-red-100 bg-red-50 p-3">
                          <p className="text-xs font-semibold text-red-800">
                            Rejection Reason
                          </p>
                          <p className="mt-1 text-sm text-red-700">
                            {request.rejectionReason}
                          </p>
                        </div>
                      )}

                      <p className="mt-4 text-xs text-gray-400">
                        Submitted{" "}
                        {request.createdAt
                          ? new Date(request.createdAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              },
                            )
                          : ""}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default BranchRequestsPage;
