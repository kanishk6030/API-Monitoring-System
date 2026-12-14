import { NavLink } from 'react-router-dom';
import { cn } from '../../lib/utils';
import { Activity, BarChart3, HeartPulse, KeyRound, LayoutDashboard, Settings, Users, X, Zap } from 'lucide-react';
import styles from '../../styles/modules/layout/Sidebar.module.scss';

const sections = [
    { label: 'Overview', items: [{ title: 'Dashboard', href: '/', icon: LayoutDashboard }, { title: 'API Analytics', href: '/traffic', icon: BarChart3 }] },
    { label: 'Monitoring', items: [{ title: 'Endpoints', href: '/endpoints', icon: Activity }, { title: 'System Health', href: '/status-codes', icon: HeartPulse }] },
    { label: 'Management', items: [{ title: 'Clients', href: '/api-keys', icon: Users }] },
    { label: 'Preferences', items: [{ title: 'Settings', href: '/settings', icon: Settings }] },
];

export function Sidebar({ isOpen, onClose }) {
    return (
        <>
            {isOpen && <button className={styles.mobileOverlay} type="button" aria-label="Close navigation" onClick={onClose} />}
            <aside className={cn(styles.sidebar, !isOpen && styles.closed)} aria-label="Sidebar">
                <div className={styles.sidebarContainer}>
                    <div className={styles.logoSection}>
                        <div className={styles.logoIcon}><Zap aria-hidden="true" /></div>
                        <div className={styles.logoText}><strong>API WATCH</strong><span>MONITORING CONSOLE</span></div>
                        <button className={styles.closeButton} type="button" onClick={onClose} aria-label="Close navigation"><X /></button>
                    </div>
                    <div className={styles.workspaceSwitcher}><span className={styles.workspaceAvatar}>A</span><span><strong>Acme workspace</strong><small>Production</small></span></div>
                    <nav className={styles.navigation} aria-label="Main navigation">
                        {sections.map((section) => <div className={styles.navSection} key={section.label}>
                            <p className={styles.sectionLabel}>{section.label}</p>
                            <div className={styles.navList}>{section.items.map(({ title, href, icon: Icon }) => (
                                <NavLink key={href} to={href} end={href === '/'} onClick={onClose} className={({ isActive }) => cn(styles.navLink, isActive && styles.active)}>
                                    <Icon aria-hidden="true" /><span>{title}</span>
                                </NavLink>
                            ))}</div>
                        </div>)}
                    </nav>
                    <div className={styles.sidebarFooter}>
                        {/* Disabled: no backend documentation API. */}
                        <div className={styles.sidebarUser}><div className={styles.userAvatar}>SA</div><div><strong>Super admin</strong><span>Owner account</span></div><KeyRound /></div>
                    </div>
                </div>
            </aside>
        </>
    );
}
