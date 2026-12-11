import { Routes, Route } from "react-router-dom";

import PublicLayout from "../layouts/PublicLayout";
import JobseekerLayout from "../layouts/JobseekerLayout";
import RecruiterLayout from "../layouts/RecruiterLayout";

import ForEmployersPage from "../pages/public/ForEmployersPage";
import HomePage from "../pages/public/HomePage";
import JobsPage from "../pages/public/JobsPage";
import JobDetailsPage from "../pages/public/JobDetailsPage";
import CompanyDetailsPage from "../pages/public/CompanyDetailsPage";
import CompaniesPage from "../pages/public/CompaniesPage";
import NearbyJobsPage from "../pages/jobseeker/NearbyJobsPage";

import LoginPage from "../pages/public/LoginPage";
import SignupPage from "../pages/public/SignupPage";
import VerifyEmailPage from "../pages/public/VerifyEmailPage";

import MyProfilePage from "../pages/jobseeker/MyProfilePage";
import JobseekerDashboard from "../pages/jobseeker/JobseekerDashboard";
import SavedJobsPage from "../pages/jobseeker/SavedJobsPage";
import MyApplicationsPage from "../pages/jobseeker/MyApplicationsPage";
import JobseekerInterviewsPage from "../pages/jobseeker/JobseekerInterviewsPage";
import JobseekerNotificationsPage from "../pages/jobseeker/JobseekerNotificationsPage";

import RecruiterProfilePage from "../pages/recruiter/RecruiterProfilePage";
import RecruiterDashboard from "../pages/recruiter/RecruiterDashboard";
import MyJobsPage from "../pages/recruiter/MyJobsPage";
import PostJobPage from "../pages/recruiter/PostJobPage";
import BranchesPage from "../pages/recruiter/BranchesPage";
import BranchRequestsPage from "../pages/recruiter/BranchRequestsPage";
import NotificationsPage from "../pages/recruiter/NotificationsPage";
import CompanyPage from "../pages/recruiter/CompanyPage";
import ApplicantsPage from "../pages/recruiter/ApplicantsPage";
import InterviewsPage from "../pages/recruiter/InterviewsPage";
import EditJobPage from "../pages/recruiter/EditJobPage";

import AdminLayout from "../layouts/AdminLayout";
import AdminDashboard from "../pages/admin/AdminDashboard";
import CompanyRequests from "../pages/admin/CompanyRequests";
import RecruiterRequests from "../pages/admin/RecruiterRequests";
import BranchRequests from "../pages/admin/BranchRequests";
import Users from "../pages/admin/Users";
import Jobs from "../pages/admin/Jobs";
import AdminNotifications from "../pages/admin/AdminNotifications";
import AdminProfile from "../pages/admin/AdminProfile";

import ProtectedRoute from "./ProtectedRoute";
import GuestOnlyRoute from "./GuestOnlyRoute";

function AppRoutes() {
  return (
    <Routes>
      {/* GUEST ONLY ROUTES */}

      <Route element={<GuestOnlyRoute />}>
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />

          <Route path="jobs" element={<JobsPage />} />
          <Route path="jobs/:id" element={<JobDetailsPage />} />

          <Route path="companies" element={<CompaniesPage />} />
          <Route path="companies/:id" element={<CompanyDetailsPage />} />

          <Route path="for-employers" element={<ForEmployersPage />} />
        </Route>

        {/* AUTHENTICATION ROUTES */}

        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
      </Route>

      {/* EMAIL VERIFICATION */}

      <Route path="/verify-email" element={<VerifyEmailPage />} />

      {/* PROTECTED JOBSEEKER WORKSPACE */}

      <Route element={<ProtectedRoute allowedRoles={["jobseeker"]} />}>
        <Route path="jobseeker" element={<JobseekerLayout />}>
          <Route index element={<JobseekerDashboard />} />

          <Route path="profile" element={<MyProfilePage />} />

          <Route path="jobs" element={<JobsPage />} />
          <Route path="jobs/:id" element={<JobDetailsPage />} />

          <Route path="saved-jobs" element={<SavedJobsPage />} />
          <Route path="nearby-jobs" element={<NearbyJobsPage />} />
          <Route path="applications" element={<MyApplicationsPage />} />
          <Route path="companies" element={<CompaniesPage />} />
          <Route path="companies/:id" element={<CompanyDetailsPage />} />
          <Route
            path="notifications"
            element={<JobseekerNotificationsPage />}
          />
          <Route path="interviews" element={<JobseekerInterviewsPage />} />
        </Route>
      </Route>

      {/* PROTECTED RECRUITER WORKSPACE */}

      <Route element={<ProtectedRoute allowedRoles={["recruiter"]} />}>
        <Route path="recruiter" element={<RecruiterLayout />}>
          <Route path="profile" element={<RecruiterProfilePage />} />
          <Route index element={<RecruiterDashboard />} />
          <Route path="jobs" element={<MyJobsPage />} />
          <Route path="jobs/create" element={<PostJobPage />} />
          <Route path="company" element={<CompanyPage />} />
          <Route path="branches" element={<BranchesPage />} />
          <Route path="branch-requests" element={<BranchRequestsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="/recruiter/applicants" element={<ApplicantsPage />} />
          <Route path="/recruiter/interviews" element={<InterviewsPage />} />
          <Route path="jobs/:id/edit" element={<EditJobPage />} />
        </Route>
      </Route>

      {/* PROTECTED ADMIN WORKSPACE */}

      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route path="admin" element={<AdminLayout />}>
          <Route path="profile" element={<AdminProfile />} />
          <Route index element={<AdminDashboard />} />
          <Route path="company-requests" element={<CompanyRequests />} />
          <Route path="recruiter-requests" element={<RecruiterRequests />} />
          <Route path="branch-requests" element={<BranchRequests />} />
          <Route path="users" element={<Users />} />
          <Route path="jobs" element={<Jobs />} />
          <Route path="notifications" element={<AdminNotifications />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default AppRoutes;
