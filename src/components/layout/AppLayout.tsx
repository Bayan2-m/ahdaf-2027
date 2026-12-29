import { CalendarDays, Feather, Home, LayoutGrid, Mail, Sprout, Target, type LucideIcon } from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import Avatar from '../common/Avatar';
import { useProfiles } from '../../hooks/useProfiles';
import styles from './AppLayout.module.css';

const NAV_ITEMS: { to: string; label: string; icon: LucideIcon }[] = [
  { to: '/home', label: 'الرئيسية', icon: Home },
  { to: '/quarters', label: 'الأرباع', icon: LayoutGrid },
  { to: '/weeks', label: 'الأسابيع', icon: CalendarDays },
  { to: '/goals', label: 'أهدافي', icon: Target },
  { to: '/reflection', label: 'وقفة', icon: Feather },
  { to: '/message', label: 'رسالتي', icon: Mail },
];

export default function AppLayout() {
  const { activeProfile } = useProfiles();
  if (!activeProfile) return null;

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <Link to="/home" className={styles.brand}>
          <Sprout size={22} aria-hidden="true" />
          <span>أهداف 2027</span>
        </Link>
        <div className={styles.user}>
          <Avatar avatar={activeProfile.avatar} color={activeProfile.color} size="sm" />
          <span>{activeProfile.name}</span>
        </div>
      </header>

      <nav className={styles.nav} aria-label="التنقل الرئيسي">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={styles.link}>
            <Icon size={20} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
