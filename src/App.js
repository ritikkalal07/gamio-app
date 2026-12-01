import './styles/style.css';
import './styles/admin_style.css';
import './styles/arena/tokens.css';
import './styles/arena/base.css';
import './styles/arena/components.css';
import './styles/arena/site.css';
import './styles/arena/showcase.css';
import './styles/arena/video-hero.css';
import './styles/arena/home.css';
import './styles/arena/console.css';
import './styles/arena-theme.css';
import './utils/script.js';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/inter-tight';
import '@fontsource/anton';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/jetbrains-mono/600.css';
import React from "react";
import { Routes, Route, Outlet, Navigate } from 'react-router-dom';

import Navbar from './components/Navbar';
import Footer from './components/Footer';

import BookingPage from './pages/BookingPage';
import Home from './pages/site/Home';
import Explore from './pages/site/Explore';
import VenueDetails from './pages/VenueDetails';
import BookSlot from './pages/BookSlot';
import Dashboard from './pages/Dashboard';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import Forgot from './pages/Forgot';
import ResetPassword from './pages/ResetPassword';
import VerifyOtp from './pages/VerifyOtp';
import AdminSlotsPage from './pages/Admin/AdminSlotsPage';
import BulkUpload from './pages/Admin/BulkUpload';
import PaymentPage from "./pages/PaymentPage";
import PaymentSuccess from "./pages/PaymentSuccess";


import ProtectedRoute from './components/ProtectedRoute';

import SideBar from './components/Admin/SideBar';
import AdminDashboard from './pages/Admin/Admin_DashBoard';
import AdminBookings from './pages/Admin/Admin_Bookings';
import AddGame from './pages/Admin/AddGame';
import GamesList from './pages/Admin/GamesList';
import Users from './pages/Admin/Users';
import AdminFeedback from './pages/Admin/Admin_Feedback';
import AdminPayments from "./pages/Admin/AdminPayments";

function UserLayout() {
  return (
    <div className="site public-layout">
      <Navbar />
      <main className="site-main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

function AdminLayout() {
  return (
    <div className="console">
      <SideBar />
      <div className="console-main admin-content">
        <Outlet />
      </div>
    </div>
  );
}

function App() {
  return (
    <div className="app-container">
      <Routes>
        <Route element={<UserLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/sport" element={<Explore mode="play" />} />
          <Route path="/play" element={<Explore mode="play" />} />
          <Route path="/venues" element={<Explore mode="venues" />} />
          <Route path="/venues/:id" element={<VenueDetails />} />
          <Route path="/venue/:id" element={<VenueDetails />} />
          <Route path="/book/:id" element={<BookSlot />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/bookingpage" element={<BookingPage />} />
          <Route path="/booking" element={<Navigate to="/venues" replace />} />
          <Route path="/verify-otp" element={<VerifyOtp />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot" element={<Forgot />} />
          <Route path="/verify-signup" element={<VerifyOtp />} />
          <Route path="/confirm-booking/:id/:time/:price" element={<Navigate to="/venues" replace />} />
          <Route path="/my-bookings" element={<Dashboard initialTab="upcoming" />} />
          <Route path="/pay" element={<PaymentPage />} />
          <Route path="/ResetPassword" element={<ResetPassword />} />
          <Route path="/payment-success" element={<PaymentSuccess />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="venues" element={<GamesList />} />
            <Route path="bookings" element={<AdminBookings />} />
            <Route path="users" element={<Users />} />
            <Route path="addgame" element={<AddGame />} />
            <Route path="bulkupload" element={<BulkUpload />} />
            <Route path="gameslist" element={<GamesList />} />
            <Route path="adminfeedback" element={<AdminFeedback />} />
            <Route path="adminslotspage" element={<AdminSlotsPage />} />
            <Route path="payments" element={<AdminPayments />} />
          </Route>
        </Route>
      </Routes>
    </div>
  );
}

export default App;
