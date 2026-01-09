import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./pages/Dashboard"; 
import Profile from "./pages/Profile";
import Login from "./pages/Login";
import Workouts from "./pages/Workouts";
import Notifications from "./pages/Notifications";
import WorkoutCategory from "./pages/WorkoutCategory";
import Register from "./pages/Register";  
import MealPlanner from "./pages/MealPlanner"; 
import PrivateRoute from "./components/PrivateRoute"; 
import WorkoutSession from "./pages/WorkoutSession";
import WorkoutComplete from "./pages/WorkoutComplete";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import ResponsiveContainer from "./components/ResponsiveContainer";

function App() {
  const isAuthenticated = !!localStorage.getItem("token");

  return (
    <Router>
      <ResponsiveContainer>
        <Routes>
        {/* Root route - redirect to login or dashboard */}
        <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Login />} />

        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        {/* Private Routes */}
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <PrivateRoute>
              <Profile />
            </PrivateRoute>
          }
        />
        <Route
          path="/workouts"
          element={
            <PrivateRoute>
              <Workouts />
            </PrivateRoute>
          }
        />
        <Route
          path="/meal-planner"
          element={
            <PrivateRoute>
              <MealPlanner />
            </PrivateRoute>
          }
        />
        <Route
          path="/notifications"
          element={
            <PrivateRoute>
              <Notifications />
            </PrivateRoute>
          }
        />
        <Route
          path="/workout/category/:category"
          element={
            <PrivateRoute>
              <WorkoutCategory />
            </PrivateRoute>
          }
        />
        <Route
          path="/workout-session/:id"
          element={
            <PrivateRoute>
              <WorkoutSession />
            </PrivateRoute>
          }
        />
        <Route
          path="/workout-complete"
          element={
            <PrivateRoute>
              <WorkoutComplete />
            </PrivateRoute>
          }
        />

        {/* Fallback route */}
        <Route
          path="*"
          element={isAuthenticated ? <Navigate to="/dashboard" /> : <Navigate to="/login" />}
        />
        </Routes>
      </ResponsiveContainer>
    </Router>
  );
}

export default App;