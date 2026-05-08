"use client";

import { useState } from "react";
import Tables from "./components/Tables/TablesPage";
import MenuPage from "./components/Menu/MenuPage";
import StaffPage from "./components/Staff/StaffPage";
import SettingsPage from "./components/Settings/SettingsPage";
/*import dashboardPage from "./components/Dashboard/DashboardPage";*/
type Tab =
  | "Dashboard"
  | "Orders"
  | "Menu"
  | "Tables"
  | "Staff"
  | "Billing"
  | "Settings";

type AuthScreen = "login" | "forgot";


function AuthPage({ onLogin }: { onLogin: () => void }) {
  const [screen, setScreen] = useState<AuthScreen>("login");

  // Login state
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword]     = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Forgot state
  const [resetIdentifier, setResetIdentifier] = useState("");
  const [resetSent, setResetSent] = useState(false);

  const handleLogin = () => {
    setLoginError("");
    if (!identifier.trim() || !password) {
      setLoginError("Please enter your email / phone and password.");
      return;
    }
    // TODO: replace with real auth
    onLogin();
  };

  const handleForgot = () => {
    if (!resetIdentifier.trim()) return;
    setResetSent(true);
  };

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
      <div className="w-full max-w-sm">

        {/* Logo / brand */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Resto Admin</h1>
          <p className="text-zinc-500 text-sm mt-1">
            {screen === "login" ? "Sign in to your account" : "Reset your password"}
          </p>
        </div>

        {/* Card */}
        <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-2xl p-6 flex flex-col gap-4">

          {/* ── LOGIN ── */}
          {screen === "login" && (
            <>
              {/* Email or phone */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm text-zinc-400">Email or Phone</label>
                <input
                  type="text"
                  placeholder="you@example.com or +1 234 567 8900"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                  autoFocus
                  className="
                    bg-white/5 border border-white/10 rounded-xl px-4 py-2.5
                    text-white placeholder-zinc-600 text-sm
                    outline-none focus:border-white/30 transition-all
                  "
                />
              </div>

              {/* Password */}
              <div className="flex flex-col gap-1.5">
                <label className="text-sm text-zinc-400">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                    className="
                      w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 pr-16
                      text-white placeholder-zinc-600 text-sm
                      outline-none focus:border-white/30 transition-all
                    "
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors text-xs"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {/* Error */}
              {loginError && (
                <p className="text-red-400 text-xs">{loginError}</p>
              )}

              {/* Forgot password */}
              <button
                onClick={() => { setScreen("forgot"); setLoginError(""); }}
                className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors self-end -mt-1"
              >
                Forgot password?
              </button>

              {/* Sign in */}
              <button
                onClick={handleLogin}
                className="
                  w-full bg-white text-black font-semibold py-2.5 rounded-xl
                  transition-all duration-300 hover:bg-zinc-100
                  hover:scale-[1.02] active:scale-95
                "
              >
                Sign In
              </button>
            </>
          )}

          {/* ── FORGOT PASSWORD ── */}
          {screen === "forgot" && !resetSent && (
            <>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Enter your email or phone number and we'll send you a reset link.
              </p>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm text-zinc-400">Email or Phone</label>
                <input
                  type="text"
                  placeholder="you@example.com or +1 234 567 8900"
                  value={resetIdentifier}
                  onChange={(e) => setResetIdentifier(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleForgot()}
                  autoFocus
                  className="
                    bg-white/5 border border-white/10 rounded-xl px-4 py-2.5
                    text-white placeholder-zinc-600 text-sm
                    outline-none focus:border-white/30 transition-all
                  "
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setScreen("login")}
                  className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 transition-all active:scale-95 text-sm"
                >
                  Back
                </button>
                <button
                  onClick={handleForgot}
                  className="flex-1 py-2.5 rounded-xl bg-white text-black font-semibold hover:bg-zinc-100 transition-all active:scale-95 text-sm"
                >
                  Send Link
                </button>
              </div>
            </>
          )}

          {/* ── RESET SENT ── */}
          {screen === "forgot" && resetSent && (
            <>
              <div className="text-center py-2">
                <div className="text-4xl mb-3">✉️</div>
                <p className="font-semibold mb-1">Check your inbox</p>
                <p className="text-zinc-400 text-sm leading-relaxed">
                  A reset link was sent to{" "}
                  <span className="text-white">{resetIdentifier}</span>.
                </p>
              </div>
              <button
                onClick={() => { setScreen("login"); setResetSent(false); setResetIdentifier(""); }}
                className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 transition-all active:scale-95 text-sm"
              >
                Back to Sign In
              </button>
            </>
          )}

        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   MAIN DASHBOARD
───────────────────────────────────────────── */
export default function RestaurantOwnerDashboard() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab | null>(null);

  const menu: Tab[] = [
    "Dashboard",
    "Orders",
    "Menu",
    "Tables",
    "Staff",
    "Billing",
    "Settings",
  ];

  if (!loggedIn) {
    return <AuthPage onLogin={() => setLoggedIn(true)} />;
  }

  const renderContent = () => {
    if (!activeTab) {
      return (
        <div className="h-full flex items-center justify-center text-zinc-400 text-xl">
          Select a tab to start
        </div>
      );
    }

    switch (activeTab) {
      case "Tables":
        return <Tables />;
      case "Menu":
        return <MenuPage />;
      case "Staff":
        return <StaffPage />;
      case "Settings":
        return <SettingsPage />;
      case "Dashboard":
        return (
          <div>
            <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white/5 border border-white/10 backdrop-blur-md p-4 rounded-xl">Orders: 128</div>
              <div className="bg-white/5 border border-white/10 backdrop-blur-md p-4 rounded-xl">Tables: 24</div>
              <div className="bg-white/5 border border-white/10 backdrop-blur-md p-4 rounded-xl">Queue: 9</div>
              <div className="bg-white/5 border border-white/10 backdrop-blur-md p-4 rounded-xl">Revenue: $12,480</div>
            </div>
          </div>
        );
      default:
        return (
          <div className="bg-white/5 border border-white/10 backdrop-blur-md p-6 rounded-xl">
            {activeTab} content coming soon
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex">
      {/* Sidebar */}
      <div className="w-72 bg-white/5 backdrop-blur-xl border-r border-white/10 p-6 flex flex-col">
        <h1 className="text-2xl font-bold mb-8">Resto Admin</h1>

        <div className="space-y-3 flex-1">
          {menu.map((item) => (
            <button
              key={item}
              onClick={() => setActiveTab(item)}
              className={`w-full text-left p-3 rounded-xl transition border ${
                activeTab === item
                  ? "bg-white text-black shadow-lg"
                  : "bg-white/5 text-white border-white/10 hover:bg-white/10"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {/* Sign out */}
        <button
          onClick={() => { setLoggedIn(false); setActiveTab(null); }}
          className="w-full text-left p-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition text-sm mt-4"
        >
          Sign Out
        </button>
      </div>

      {/* Main */}
      <div className="flex-1 p-6">{renderContent()}</div>
    </div>
  );
}