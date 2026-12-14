import { useQuery } from '@tanstack/react-query';
import { Bell, CheckCircle2, LockKeyhole, Palette, ShieldCheck, UserRound } from 'lucide-react';
import { authApi } from '../api/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, PageStatus, Skeleton } from '../components/ui';
import { ThemeSelector } from '../components/ThemeSelector';
import styles from '../styles/modules/pages/SettingsPage.module.scss';

function ValueRow({ label, value }) {
    return <div className={styles.valueRow}><span>{label}</span><strong>{value || '—'}</strong></div>;
}

export function SettingsPage() {
    const profileQuery = useQuery({ queryKey: ['profile'], queryFn: authApi.getProfile, staleTime: 60_000 });
    if (profileQuery.isPending) return <div className={styles.loading}><Skeleton className={styles.loadingTitle} /><Skeleton className={styles.loadingCard} /><Skeleton className={styles.loadingCard} /></div>;
    if (profileQuery.error) return <PageStatus isLoading={false} error={profileQuery.error} onRetry={profileQuery.refetch} errorText="Failed to load account settings" />;
    const profile = profileQuery.data?.data ?? {};
    return <div className={styles.page}>
        <header className={styles.header}><div><p className={styles.eyebrow}>PREFERENCES / ACCOUNT</p><h1>Settings</h1><p>Manage your profile, account security, and dashboard preferences.</p></div></header>
        <div className={styles.grid}>
            <Card><CardHeader><div className={styles.cardHeading}><UserRound /><div><CardTitle>Profile settings</CardTitle><CardDescription>Authenticated profile details from the API.</CardDescription></div></div></CardHeader><CardContent><div className={styles.valueList}><ValueRow label="Username" value={profile.username} /><ValueRow label="Email" value={profile.email} /><ValueRow label="Role" value={profile.role} /></div><p className={styles.note}>Profile editing is unavailable because the backend exposes profile read access only.</p></CardContent></Card>
            <Card><CardHeader><div className={styles.cardHeading}><CheckCircle2 /><div><CardTitle>Account information</CardTitle><CardDescription>Current account association and state.</CardDescription></div></div></CardHeader><CardContent><div className={styles.valueList}><ValueRow label="Account status" value={profile.isActive === false ? 'Inactive' : 'Active'} /><ValueRow label="Client ID" value={profile.clientId} /><ValueRow label="Created" value={profile.createdAt ? new Date(profile.createdAt).toLocaleDateString() : '—'} /></div></CardContent></Card>
            <Card><CardHeader><div className={styles.cardHeading}><LockKeyhole /><div><CardTitle>Security</CardTitle><CardDescription>Session and authentication controls.</CardDescription></div></div></CardHeader><CardContent><div className={styles.securityState}><ShieldCheck /><div><strong>HTTP-only session cookie active</strong><span>Authentication is managed by the backend authToken cookie.</span></div></div><p className={styles.note}>Password changes, session revocation, and token management are not exposed by the current backend.</p></CardContent></Card>
            <Card><CardHeader><div className={styles.cardHeading}><Palette /><div><CardTitle>Theme preferences</CardTitle><CardDescription>Choose the dashboard appearance stored in this browser.</CardDescription></div></div></CardHeader><CardContent><ThemeSelector /></CardContent></Card>
            <Card><CardHeader><div className={styles.cardHeading}><Bell /><div><CardTitle>Notification preferences</CardTitle><CardDescription>Alert delivery and notification routing.</CardDescription></div></div></CardHeader><CardContent><div className={styles.unavailable}><Bell /><div><strong>Not available yet</strong><span>The backend has no notification preference or alert delivery endpoint, so no unsaved controls are shown.</span></div></div></CardContent></Card>
        </div>
    </div>;
}
