import MainLayout from "../registration/layout/MainLayout";
import MainPage from "../registration/pages/MainPage";
import UserPage from "../registration/pages/UserPage";
import LoginPage from "../registration/pages/LoginPage";
import CourseSearchPage from "../registration/pages/CourseSearchPage";
import TimetablePage from "../registration/pages/TimetablePage";
import FavoritesPage from "../registration/pages/FavoritesPage";
import HistoryPage from "../registration/pages/HistoryPage";
import AIRecommendationPage from "../registration/pages/AIRecommendationPage";
import ChatbotPage from "../registration/pages/ChatbotPage";
import ProfileEditPage from "../registration/pages/ProfileEditPage";
import NoticesPage from "../registration/pages/NoticesPage";
import { useUserStore } from "../registration/store/userStore";
import { Navigate, Routes, Route } from "react-router-dom";
import type { ReactNode } from "react";
import AdminPage from "../admin/pages/AdminPage";
import PreTimetablePage from "../registration/pages/PreTimetablePage";

export default function AppRoutes() {
  const user = useUserStore((state) => state.user);

  const protectedPage = (element: ReactNode) =>
    user ? element : <Navigate to="/" replace />;

  return (
    <Routes>
      <Route
        path="/"
        element={user ? <Navigate to="/mainPage" replace /> : <LoginPage />}
      />

      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<UserPage />} />

      <Route element={<MainLayout />}>
        <Route path="/mainPage" element={protectedPage(<MainPage />)} />

        <Route path="/courses" element={protectedPage(<CourseSearchPage />)} />

        <Route path="/timetable" element={protectedPage(<TimetablePage />)} />

        <Route
          path="/pre-timetable"
          element={protectedPage(<PreTimetablePage />)}
        />

        <Route path="/ai" element={protectedPage(<AIRecommendationPage />)} />

        <Route path="/chatbot" element={protectedPage(<ChatbotPage />)} />

        <Route path="/profile" element={protectedPage(<ProfileEditPage />)} />

        <Route path="/favorites" element={protectedPage(<FavoritesPage />)} />

        <Route path="/history" element={protectedPage(<HistoryPage />)} />

        <Route path="/notices" element={protectedPage(<NoticesPage />)} />
      </Route>

      <Route path="/admin" element={<AdminPage />} />

      <Route
        path="*"
        element={<Navigate to={user ? "/mainPage" : "/"} replace />}
      />
    </Routes>
  );
}
