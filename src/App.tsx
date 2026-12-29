import { Link, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout';
import { useProfiles } from './hooks/useProfiles';
import Dashboard from './pages/Dashboard/Dashboard';
import Goals from './pages/Goals/Goals';
import Message from './pages/Message/Message';
import Reflection from './pages/Reflection/Reflection';
import QuarterDetails from './pages/QuarterDetails/QuarterDetails';
import Quarters from './pages/Quarters/Quarters';
import WeekDetails from './pages/WeekDetails/WeekDetails';
import Weeks from './pages/Weeks/Weeks';
import Welcome from './pages/Welcome/Welcome';
import styles from './pages/NotFound.module.css';

function RequireProfile() {
  const { activeProfile } = useProfiles();
  if (!activeProfile) return <Navigate to="/welcome" replace />;
  return <Outlet />;
}

function RootRedirect() {
  const { activeProfile } = useProfiles();
  return <Navigate to={activeProfile ? '/home' : '/welcome'} replace />;
}

function NotFound() {
  return (
    <main className={styles.page}>
      <h1>هذه الصفحة غير موجودة.</h1>
      <Link className="btn btn--primary" to="/">
        العودة إلى الرئيسية
      </Link>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/welcome" element={<Welcome />} />
      <Route element={<RequireProfile />}>
        <Route element={<AppLayout />}>
          <Route path="/home" element={<Dashboard />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="/reflection" element={<Reflection />} />
          <Route path="/message" element={<Message />} />
          <Route path="/quarters" element={<Quarters />} />
          <Route path="/quarters/:quarterId" element={<QuarterDetails />} />
          <Route path="/weeks" element={<Weeks />} />
          <Route path="/weeks/:weekNumber" element={<WeekDetails />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
