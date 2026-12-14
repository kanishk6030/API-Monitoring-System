import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Bell, ChevronDown, Clock, Command, LogOut, Menu, RefreshCw, Search, X } from 'lucide-react';
import { useQueryClient, useIsFetching } from '@tanstack/react-query';
import { useDashboardQuery } from '../../hooks/useDashboardQuery';
import { QUERY_KEYS } from '../../constants';
import { Sidebar } from './Sidebar';
import styles from '../../styles/modules/layout/DashboardLayout.module.scss';

const pageNames = {
    '/': 'Dashboard', '/traffic': 'API Analytics', '/endpoints': 'Endpoints',
    '/errors': 'API Logs', '/status-codes': 'System Health', '/api-keys': 'Clients',
    '/settings': 'Settings', '/docs': 'Documentation',
};

export function DashboardLayout({ children, onLogout }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const location = useLocation();
    const queryClient = useQueryClient();
    const isFetching = useIsFetching({ queryKey: QUERY_KEYS.DASHBOARD }) > 0;
    const { dataUpdatedAt } = useDashboardQuery({ notifyOnChangeProps: ['dataUpdatedAt'] });
    const title = pageNames[location.pathname] ?? 'API Watch';
    const lastUpdated = dataUpdatedAt ? new Date(dataUpdatedAt).toLocaleTimeString() : '--';

    return (
        <div className={styles.container}>
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
            <div className={styles.mainContent}>
                <header className={styles.header}>
                    <div className={styles.headerContent}>
                        <button className={styles.mobileMenuButton} onClick={() => setSidebarOpen((open) => !open)} aria-label={sidebarOpen ? 'Close menu' : 'Open menu'}>
                            {sidebarOpen ? <X /> : <Menu />}
                        </button>
                        <div className={styles.pageTitle}>
                            <div className={styles.breadcrumb}><span>API WATCH</span><b>/</b><strong>{title}</strong></div>
                            <h1>{title}</h1>
                            <p><Clock /> Last updated: {lastUpdated}</p>
                        </div>
                        <div className={styles.topActions}>
                            <button className={styles.searchButton} type="button"><Search /><span>Search anything</span><kbd><Command /> K</kbd></button>
                            <button className={styles.iconButton} type="button" aria-label="Notifications"><Bell /><i /></button>
                            <button className={styles.iconButton} type="button" onClick={() => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.DASHBOARD })} disabled={isFetching} aria-label="Refresh data"><RefreshCw className={isFetching ? styles.spinning : ''} /></button>
                            <div className={styles.profileWrap}>
                                <button className={styles.profileButton} type="button" onClick={() => setProfileOpen((open) => !open)} aria-expanded={profileOpen}>
                                    <span className={styles.profileAvatar}>SA</span><span className={styles.profileName}>Super admin</span><ChevronDown />
                                </button>
                                {profileOpen && <div className={styles.profileMenu}><strong>Super admin</strong><span>Owner account</span><button type="button" onClick={onLogout}><LogOut /> Sign out</button></div>}
                            </div>
                        </div>
                    </div>
                </header>
                <main className={styles.pageContent}>{children}</main>
            </div>
        </div>
    );
}
