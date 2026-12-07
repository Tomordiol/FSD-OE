import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from '../components/ProtectedRoute';

// Public pages
import { HomePage } from '../pages/HomePage';
import { AboutPage } from '../pages/AboutPage';
import { CollectionCentresPage } from '../pages/CollectionCentresPage';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { UnauthorizedPage } from '../pages/UnauthorizedPage';
import { NotFoundPage } from '../pages/NotFoundPage';

// Citizen pages
import { CitizenDashboard } from '../dashboards/citizen/CitizenDashboard';
import { CreateRequestPage } from '../dashboards/citizen/CreateRequestPage';
import { MyRequestsPage } from '../dashboards/citizen/MyRequestsPage';
import { TrackRequestPage } from '../dashboards/citizen/TrackRequestPage';
import { CollectionHistoryPage } from '../dashboards/citizen/CollectionHistoryPage';
import { CitizenProfilePage } from '../dashboards/citizen/CitizenProfilePage';

// Staff pages
import { StaffDashboard } from '../dashboards/staff/StaffDashboard';
import { IncomingRequestsPage } from '../dashboards/staff/IncomingRequestsPage';
import { RequestDetailsPage } from '../dashboards/staff/RequestDetailsPage';
import { UpdateStatusPage } from '../dashboards/staff/UpdateStatusPage';
import { StaffRecordsPage } from '../dashboards/staff/StaffRecordsPage';

// Admin pages
import { AdminDashboard } from '../dashboards/admin/AdminDashboard';
import { ManageCitizensPage } from '../dashboards/admin/ManageCitizensPage';
import { ManageStaffPage } from '../dashboards/admin/ManageStaffPage';
import { ManageCentresPage } from '../dashboards/admin/ManageCentresPage';
import { ManageRequestsPage } from '../dashboards/admin/ManageRequestsPage';
import { AdminRecordsPage } from '../dashboards/admin/AdminRecordsPage';
import { StatisticsReportsPage } from '../dashboards/admin/StatisticsReportsPage';

export function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/centres" element={<CollectionCentresPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      {/* Citizen Protected Routes */}
      <Route
        path="/citizen"
        element={<Navigate to="/citizen/dashboard" replace />}
      />
      <Route
        path="/citizen/dashboard"
        element={
          <ProtectedRoute allowedRoles={['citizen']}>
            <CitizenDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/citizen/create-request"
        element={
          <ProtectedRoute allowedRoles={['citizen']}>
            <CreateRequestPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/citizen/requests"
        element={
          <ProtectedRoute allowedRoles={['citizen']}>
            <MyRequestsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/citizen/track"
        element={
          <ProtectedRoute allowedRoles={['citizen']}>
            <TrackRequestPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/citizen/track/:id"
        element={
          <ProtectedRoute allowedRoles={['citizen']}>
            <TrackRequestPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/citizen/history"
        element={
          <ProtectedRoute allowedRoles={['citizen']}>
            <CollectionHistoryPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/citizen/profile"
        element={
          <ProtectedRoute allowedRoles={['citizen']}>
            <CitizenProfilePage />
          </ProtectedRoute>
        }
      />

      {/* Staff Protected Routes */}
      <Route
        path="/staff"
        element={<Navigate to="/staff/dashboard" replace />}
      />
      <Route
        path="/staff/dashboard"
        element={
          <ProtectedRoute allowedRoles={['staff']}>
            <StaffDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/staff/requests"
        element={
          <ProtectedRoute allowedRoles={['staff']}>
            <IncomingRequestsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/staff/requests/:id"
        element={
          <ProtectedRoute allowedRoles={['staff']}>
            <RequestDetailsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/staff/update-status"
        element={
          <ProtectedRoute allowedRoles={['staff']}>
            <UpdateStatusPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/staff/records"
        element={
          <ProtectedRoute allowedRoles={['staff']}>
            <StaffRecordsPage />
          </ProtectedRoute>
        }
      />

      {/* Admin Protected Routes */}
      <Route
        path="/admin"
        element={<Navigate to="/admin/dashboard" replace />}
      />
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/citizens"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <ManageCitizensPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/staff"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <ManageStaffPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/centres"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <ManageCentresPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/requests"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <ManageRequestsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/records"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminRecordsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/statistics"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <StatisticsReportsPage />
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
