import { Routes, Route } from 'react-router-dom';
import RootLayout from './layouts/RootLayout.jsx';
import AuthLayout from './layouts/AuthLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Placeholder from './components/Placeholder.jsx';

import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import VerifyEmail from './pages/VerifyEmail.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from './pages/ResetPassword.jsx';
import Profile from './pages/Profile.jsx';
import NotFound from './pages/NotFound.jsx';
import WingsList from './pages/WingsList.jsx';
import WingDetail from './pages/WingDetail.jsx';
import EventsList from './pages/EventsList.jsx';
import EventDetail from './pages/EventDetail.jsx';
import Gallery from './pages/Gallery.jsx';
import Committee from './pages/Committee.jsx';
import ProblemsList from './pages/ProblemsList.jsx';
import ProblemDetail from './pages/ProblemDetail.jsx';
import Progress from './pages/Progress.jsx';
import ContestsList from './pages/ContestsList.jsx';
import ContestDetail from './pages/ContestDetail.jsx';
import Leaderboard from './pages/Leaderboard.jsx';
import Resources from './pages/Resources.jsx';
import Blogs from './pages/Blogs.jsx';
import BlogDetail from './pages/BlogDetail.jsx';
import Projects from './pages/Projects.jsx';
import Alumni from './pages/Alumni.jsx';
import VerifyCertificate from './pages/VerifyCertificate.jsx';
import SubmitProject from './pages/SubmitProject.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import AdminUsers from './pages/AdminUsers.jsx';
import AdminActivity from './pages/AdminActivity.jsx';
import AdminSettings from './pages/AdminSettings.jsx';
import AdminWings from './pages/AdminWings.jsx';
import AdminEvents from './pages/AdminEvents.jsx';
import AdminProblems from './pages/AdminProblems.jsx';
import AdminResources from './pages/AdminResources.jsx';
import AdminProjects from './pages/AdminProjects.jsx';
import AdminGallery from './pages/AdminGallery.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<Home />} />

        {/* Public pages */}
        <Route path="wings" element={<WingsList />} />
        <Route path="wings/:slug" element={<WingDetail />} />
        <Route path="events" element={<EventsList />} />
        <Route path="events/:slug" element={<EventDetail />} />
        <Route path="gallery" element={<Gallery />} />
        <Route path="committee" element={<Committee />} />
        <Route path="problems" element={<ProblemsList />} />
        <Route path="problems/:id" element={<ProblemDetail />} />
        <Route path="contests" element={<ContestsList />} />
        <Route path="contests/:slug" element={<ContestDetail />} />
        <Route path="leaderboard" element={<Leaderboard />} />
        <Route
          path="progress"
          element={
            <ProtectedRoute>
              <Progress />
            </ProtectedRoute>
          }
        />

        {/* Placeholders until their build phase */}
        <Route path="resources" element={<Resources />} />
        <Route path="blog" element={<Blogs />} />
        <Route path="blog/:slug" element={<BlogDetail />} />
        <Route path="projects" element={<Projects />} />
        <Route
          path="projects/submit"
          element={
            <ProtectedRoute>
              <SubmitProject />
            </ProtectedRoute>
          }
        />
        <Route path="alumni" element={<Alumni />} />
        <Route path="verify/:certId" element={<VerifyCertificate />} />

        {/* Placeholders until their build phase */}
        <Route path="about" element={<Placeholder title="About" />} />
        <Route path="contact" element={<Placeholder title="Contact" />} />
        <Route path="faq" element={<Placeholder title="FAQ" />} />

        {/* Authenticated */}
        <Route
          path="profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin"
          element={
            <ProtectedRoute roles={['secretary']}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="wings" element={<AdminWings />} />
          <Route path="events" element={<AdminEvents />} />
          <Route path="problems" element={<AdminProblems />} />
          <Route path="projects" element={<AdminProjects />} />
          <Route path="resources" element={<AdminResources />} />
          <Route path="gallery" element={<AdminGallery />} />
          <Route path="activity" element={<AdminActivity />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Auth pages */}
      <Route element={<AuthLayout />}>
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="verify-email" element={<VerifyEmail />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />
      </Route>
    </Routes>
  );
}
