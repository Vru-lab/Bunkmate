import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { ProtectedRoute } from "@/components/app/ProtectedRoute";
import { Layout } from "@/components/app/Layout";

import Login from "@/pages/Login";
import Signup from "@/pages/Signup";
import Home from "@/pages/Home";
import Browse from "@/pages/Browse";
import ListingDetail from "@/pages/ListingDetail";
import PostListing from "@/pages/PostListing";
import RoommateMatch from "@/pages/RoommateMatch";
import LeaseAnalyzer from "@/pages/LeaseAnalyzer";
import Messages from "@/pages/Messages";
import Saved from "@/pages/Saved";
import Tours from "@/pages/Tours";
import MyListings from "@/pages/MyListings";
import Reviews from "@/pages/Reviews";
import Wallet from "@/pages/Wallet";
import Settings from "@/pages/Settings";
import AIAssistantPage from "@/pages/AIAssistantPage";
import AdminLogin from "@/pages/AdminLogin";
import AdminDashboard from "@/pages/AdminDashboard";

const RootRedirect = () => {
  const { user, loading } = useAuth();
  if (loading) return null;
  return <Navigate to={user ? "/home" : "/login"} replace />;
};

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<RootRedirect />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/admin" element={<AdminLogin />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />

            <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
              <Route path="/home" element={<Home />} />
              <Route path="/browse" element={<Browse />} />
              <Route path="/listing/:id" element={<ListingDetail />} />
              <Route path="/post-listing" element={<PostListing />} />
              <Route path="/roommate-match" element={<RoommateMatch />} />
              <Route path="/lease-analyzer" element={<LeaseAnalyzer />} />
              <Route path="/messages" element={<Messages />} />
              <Route path="/saved" element={<Saved />} />
              <Route path="/tours" element={<Tours />} />
              <Route path="/my-listings" element={<MyListings />} />
              <Route path="/reviews" element={<Reviews />} />
              <Route path="/wallet" element={<Wallet />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/ai-assistant" element={<AIAssistantPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <Toaster position="top-right" />
        </AuthProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;
