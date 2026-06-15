import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import { ThemeProvider } from "./components/ui/theme-provider";
import { Toaster } from "sonner";
import { AuthProvider } from "../context/AuthContext";
import PrivateRoute from "./components/auth/PrivateRoute";

import LandingPage from "./pages/landing";
import LoginPage from "./pages/login";
import RegisterPage from "./pages/register";
import ForgotPasswordPage from "./pages/forgot-password";
import ResetPasswordPage from "./pages/reset-password";
import SetPasswordPage from "./pages/set-password";
import StudentDashboard from "./pages/student/dashboard";
import CourseCatalog from "./pages/student/courses";
import CourseDetail from "./pages/student/course-detail";
import LessonViewer from "./pages/student/lesson-viewer";
import QuizPage from "./pages/student/quiz";
import StudentProgress from "./pages/student/progress";
import AdminDashboard from "./pages/admin/dashboard";
import UserManagement from "./pages/admin/users";
import CourseManagement from "./pages/admin/courses";
import LessonEditor from "./pages/admin/lesson-editor";
import QuizCreator from "./pages/admin/quiz-creator";
import NotificationCenter from "./pages/notifications";
import ProfilePage from "./pages/profile";

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            {/* Admin only */}
            <Route element={<PrivateRoute roles={["admin"]} />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<UserManagement />} />
              <Route path="/admin/courses" element={<CourseManagement />} />
              <Route path="/admin/lesson-editor" element={<LessonEditor />} />
              <Route path="/admin/lesson-editor/:id" element={<LessonEditor />} />
              <Route path="/admin/quiz-creator" element={<QuizCreator />} />
              <Route path="/admin/quiz-creator/:id" element={<QuizCreator />} />
            </Route>

            {/* Student only */}
            <Route element={<PrivateRoute roles={["student"]} />}>
              <Route path="/student/dashboard" element={<StudentDashboard />} />
              <Route path="/student/courses" element={<CourseCatalog />} />
              <Route path="/student/course/:id" element={<CourseDetail />} />
              <Route path="/student/lesson/:id" element={<LessonViewer />} />
              <Route path="/student/quiz/:id" element={<QuizPage />} />
              <Route path="/student/progress" element={<StudentProgress />} />
            </Route>

            {/* Both roles */}
            <Route element={<PrivateRoute roles={["admin", "student"]} />}>
              <Route path="/notifications" element={<NotificationCenter />} />
              <Route path="/set-password" element={<SetPasswordPage />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
        <Toaster />
      </AuthProvider>
    </ThemeProvider>
  );
}