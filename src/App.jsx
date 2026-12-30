import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useApp } from './context/AppContext.jsx'
import PublicPages from './pages/PublicPages.jsx'
import DashboardLayout from './components/DashboardLayout.jsx'
import StudentPages from './pages/StudentPages.jsx'
import TeacherPages from './pages/TeacherPages.jsx'
import AdminPages from './pages/AdminPages.jsx'

function ProtectedRoute({ children, allowed }) {
  const { user } = useApp()
  const location = useLocation()
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />
  if (!allowed.includes(user.role)) return <Navigate to="/unauthorized" replace />
  return children
}

export default function App() {
  const { toast, closeToast } = useApp()
  return (
    <>
      {toast && <div className={`fixed right-5 top-20 z-[60] rounded-xl border px-4 py-3 text-sm shadow-xl ${toast.type === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`}>
        <button onClick={closeToast} className="font-semibold">{toast.message}</button>
      </div>}
      <Routes>
        <Route path="/" element={<PublicPages page="home" />} />
        <Route path="/about" element={<PublicPages page="about" />} />
        <Route path="/features" element={<PublicPages page="features" />} />
        <Route path="/contact" element={<PublicPages page="contact" />} />
        <Route path="/login" element={<PublicPages page="login" />} />
        <Route path="/forgot-password" element={<PublicPages page="forgot" />} />
        <Route path="/unauthorized" element={<PublicPages page="unauthorized" />} />

        <Route path="/student" element={<ProtectedRoute allowed={['student']}><DashboardLayout role="student"><StudentPages /></DashboardLayout></ProtectedRoute>} />
        <Route path="/student/:tab" element={<ProtectedRoute allowed={['student']}><DashboardLayout role="student"><StudentPages /></DashboardLayout></ProtectedRoute>} />
        <Route path="/teacher" element={<ProtectedRoute allowed={['teacher']}><DashboardLayout role="teacher"><TeacherPages /></DashboardLayout></ProtectedRoute>} />
        <Route path="/teacher/:tab" element={<ProtectedRoute allowed={['teacher']}><DashboardLayout role="teacher"><TeacherPages /></DashboardLayout></ProtectedRoute>} />
        <Route path="/teacher/:tab/:submissionId" element={<ProtectedRoute allowed={['teacher']}><DashboardLayout role="teacher"><TeacherPages /></DashboardLayout></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute allowed={['admin']}><DashboardLayout role="admin"><AdminPages /></DashboardLayout></ProtectedRoute>} />
        <Route path="/admin/:tab" element={<ProtectedRoute allowed={['admin']}><DashboardLayout role="admin"><AdminPages /></DashboardLayout></ProtectedRoute>} />

        <Route path="*" element={<PublicPages page="404" />} />
      </Routes>
    </>
  )
}
