import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import BackButton from "./components/BackButton.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import EngineerSignupPage from "./pages/EngineerSignupPage.jsx";
import ClientSignupPage from "./pages/ClientSignupPage.jsx";
import DirectoryPage from "./pages/DirectoryPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import RequestPage from "./pages/RequestPage.jsx";
import ContactPage from "./pages/ContactPage.jsx";
import FollowPage from "./pages/FollowPage.jsx";
import { useLanguage } from "./context/LanguageContext.jsx";

function Placeholder({ title }) {
  return (
    <div className="flex items-center justify-center py-32">
      <h1 className="text-3xl font-bold text-green-700 dark:text-green-400">
        {title}
      </h1>
    </div>
  );
}

function App() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-green-50 dark:bg-gray-900">
      <Navbar />
      <BackButton />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/follow" element={<FollowPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/auth/engineer" element={<EngineerSignupPage />} />
        <Route path="/auth/client" element={<ClientSignupPage />} />

        <Route
          path="/engineers"
          element={
            <ProtectedRoute>
              <DirectoryPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/request/:engineerId"
          element={
            <ProtectedRoute roles={["client"]}>
              <RequestPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/chatbot"
          element={
            <ProtectedRoute>
              <Placeholder title={t("nav.chatbot")} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/showcase"
          element={
            <ProtectedRoute>
              <Placeholder title={t("nav.showcase")} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute roles={["engineer", "admin"]}>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  );
}

export default App;