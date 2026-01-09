import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom"; 
import axios from "../api/axiosConfig"; 
import { Home, User, Dumbbell, Calendar, Bell, LogOut, Menu, X } from "lucide-react";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation(); 
  const [unread, setUnread] = useState(0);
  const [isMenuOpen, setIsMenuOpen] = useState(false); // State for mobile menu
  const token = localStorage.getItem("token");

  // Navigation Guard Logic
  const handleProtectedNavigation = (path) => {
    setIsMenuOpen(false); // Close mobile menu when navigating
    if (location.pathname.startsWith("/workout-session")) {
      const confirmLeave = window.confirm(
        "A workout is currently in progress. Do you want to leave and stop progress?"
      );
      if (confirmLeave) navigate(path);
    } else {
      navigate(path);
    }
  };

  const handleLogout = () => {
    const confirmLogout = window.confirm("Are you sure you want to log out?");
    if (confirmLogout) {
      localStorage.removeItem("token");
      navigate("/login");
    }
  };

  const fetchUnread = async () => {
    if (!token) return;
    try {
      const res = await axios.get("/notifications");
      if (res?.data && typeof res.data.unreadCount !== "undefined") {
        setUnread(res.data.unreadCount);
      }
    } catch (err) {
      console.error("Navbar: failed to fetch notifications", err);
    }
  };

  useEffect(() => {
    fetchUnread();
    const handler = () => fetchUnread();
    window.addEventListener("notifications:updated", handler);
    return () => window.removeEventListener("notifications:updated", handler);
  }, [token]);

  const navItems = [
    { icon: Home, label: "Dashboard", path: "/dashboard" },
    { icon: Dumbbell, label: "Workout", path: "/workouts" },
    { icon: Calendar, label: "Meal Planner", path: "/meal-planner" },
    { icon: User, label: "Profile", path: "/profile" },
  ];

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  return (
    <>
      <header className="bg-white shadow-md px-4 md:px-6 py-3 flex items-center justify-between w-full fixed top-0 left-0 z-60">
        {/* Brand Logo */}
        <div
          className="flex items-center gap-2 cursor-pointer z-50"
          onClick={() => handleProtectedNavigation("/dashboard")}
        >
          <div className="bg-green-600 p-1.5 rounded-lg">
            <Dumbbell size={20} className="text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">FitTracker</span>
        </div>

        {/* Desktop Date Display */}
        <div className="hidden lg:flex items-center gap-2 bg-green-50 px-3 py-1.5 rounded-full border border-green-100">
          <Calendar size={16} className="text-green-700" />
          <span className="font-medium text-green-800 text-xs">{today}</span>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.label}
                className={`flex flex-col items-center transition-all ${isActive ? 'text-green-600' : 'text-gray-500 hover:text-green-500'}`}
                onClick={() => handleProtectedNavigation(item.path)}
              >
                <item.icon size={19} />
                <span className="text-[10px] font-medium mt-1">{item.label}</span>
              </button>
            );
          })}

          {/* Notifications Dot */}
          <button
            className={`relative flex flex-col items-center ${location.pathname === '/notifications' ? 'text-green-600' : 'text-gray-500'}`}
            onClick={() => handleProtectedNavigation("/notifications")}
          >
            <Bell size={19} />
            <span className="text-[10px] font-medium mt-1">Inbox</span>
            {unread > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] w-4 h-4 flex items-center justify-center rounded-full">
                {unread}
              </span>
            )}
          </button>

          <button onClick={handleLogout} className="text-gray-400 hover:text-red-500 transition-colors pl-2 border-l">
            <LogOut size={20} />
          </button>
        </nav>

        {/* Mobile Menu Toggle */}
        <div className="md:hidden flex items-center gap-4">
           {unread > 0 && <span className="bg-red-500 w-2 h-2 rounded-full" aria-hidden="true"></span>}
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="text-gray-700 p-1"
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </header>

      {/* Mobile Sidebar / Overlay */}
      <div className={`fixed inset-0 bg-black/50 z-55 transition-opacity duration-300 md:hidden ${isMenuOpen ? "opacity-100 visible" : "opacity-0 invisible"}`} onClick={() => setIsMenuOpen(false)} />
      
      <div className={`fixed top-0 right-0 h-full w-3/4 max-w-xs sm:max-w-sm bg-white z-56 shadow-2xl transform transition-transform duration-300 ease-in-out md:hidden ${isMenuOpen ? "translate-x-0" : "translate-x-full"}`} role="dialog" aria-modal="true" aria-label="Mobile menu">
        <div className="pt-20 px-6 flex flex-col gap-6">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Menu</p>
          {navItems.map((item) => (
            <button
              key={item.label}
              className="flex items-center gap-4 text-gray-700 hover:text-green-600 text-lg font-medium"
              onClick={() => handleProtectedNavigation(item.path)}
            >
              <item.icon size={22} />
              {item.label}
            </button>
          ))}
          <button
            className="flex items-center gap-4 text-gray-700 hover:text-green-600 text-lg font-medium"
            onClick={() => handleProtectedNavigation("/notifications")}
          >
            <Bell size={22} />
            Notifications {unread > 0 && <span className="text-red-500">({unread})</span>}
          </button>
          
          <hr className="my-2" />
          
          <button
            className="flex items-center gap-4 text-red-500 text-lg font-medium"
            onClick={handleLogout}
          >
            <LogOut size={22} />
            Logout
          </button>
        </div>
      </div>
      
      {/* Spacer to push content below fixed header */}
      <div className="h-16" />
    </>
  );
}