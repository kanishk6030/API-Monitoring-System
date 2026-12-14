import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, ChevronLeft, ChevronRight, Clock3, KeyRound, Search, ShieldAlert } from 'lucide-react';
import { authApi, clientApi } from '../api/api';
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, PageStatus, Skeleton, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui';
import styles from '../styles/modules/pages/ClientManagementPage.module.scss';

const environments = ['production', 'staging', 'development', 'testing'];

function formatDate(value) {
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString();
}

function LoadingPage() {
    return <div className={styles.loading}><Skeleton className={styles.loadingTitle} /><Skeleton className={styles.loadingToolbar} /><Skeleton className={styles.loadingTable} /></div>;
}

function ApiKeyPanel({ client }) {
    const queryClient = useQueryClient();
    const [form, setForm] = useState({ name: '', description: '', environment: 'production' });
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const keysQuery = useQuery({
        queryKey: ['client-api-keys', client?.id],
        queryFn: () => clientApi.getClientApiKeys(client.id),
        enabled: Boolean(client?.id),
        staleTime: 30_000,
    });
    const mutation = useMutation({
        mutationFn: (keyData) => clientApi.createApiKey(client.id, keyData),
        onSuccess: () => {
            setForm({ name: '', description: '', environment: 'production' });
            setMessage('API key created. The secret is not displayed by this dashboard.');
            setError('');
            queryClient.invalidateQueries({ queryKey: ['client-api-keys', client.id] });
        },
        onError: (requestError) => {
            setError(requestError.response?.data?.message || 'Unable to create API key.');
            setMessage('');
        },
    });

    if (!client) return <div className={styles.keyEmpty}><KeyRound /><strong>Select a client</strong><span>Choose a client above to create and inspect masked API-key metadata.</span></div>;

    const submit = (event) => {
        event.preventDefault();
        setMessage('');
        setError('');
        if (!form.name.trim()) {
            setError('API key name is required.');
            return;
        }
        mutation.mutate({ ...form, name: form.name.trim(), description: form.description.trim() });
    };

    return <div className={styles.keyGrid}>
        <Card>
            <CardHeader><div className={styles.cardHeading}><KeyRound /><div><CardTitle>Create API key</CardTitle><CardDescription>For {client.name}. The backend supports creation and masked listing only.</CardDescription></div></div></CardHeader>
            <CardContent><form className={styles.keyForm} onSubmit={submit} noValidate>
                {error && <div className={styles.formError} role="alert">{error}</div>}
                {message && <div className={styles.formSuccess} role="status"><CheckCircle2 />{message}</div>}
                <label>Key name<Input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Production ingestion" disabled={mutation.isPending} /></label>
                <label>Description<Input value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Optional purpose" disabled={mutation.isPending} /></label>
                <label>Environment<select value={form.environment} onChange={(event) => setForm({ ...form, environment: event.target.value })} disabled={mutation.isPending}>{environments.map((environment) => <option key={environment} value={environment}>{environment}</option>)}</select></label>
                <Button type="submit" disabled={mutation.isPending}><KeyRound /> {mutation.isPending ? 'Creating...' : 'Create API key'}</Button>
            </form></CardContent>
        </Card>
        <Card>
            <CardHeader><CardTitle>Existing API keys</CardTitle><CardDescription>Only non-secret key metadata is shown.</CardDescription></CardHeader>
            <CardContent>{keysQuery.isPending ? <Skeleton className={styles.keysLoading} /> : keysQuery.error ? <div className={styles.formError}>{keysQuery.error.response?.data?.message || 'Unable to load API keys.'}</div> : keysQuery.data?.data?.length ? <div className={styles.keyList}>{keysQuery.data.data.map((key) => <div className={styles.keyItem} key={key._id ?? key.keyId}><div><strong>{key.name}</strong><code>{key.keyId}</code></div><span className={key.isActive ? styles.statusGood : styles.statusBad}>{key.isActive ? 'ACTIVE' : 'INACTIVE'}</span></div>)}</div> : <div className={styles.keyEmpty}><KeyRound /><span>No API keys have been created for this client.</span></div>}</CardContent>
        </Card>
    </div>;
}

export function ClientManagementPage() {
    const profileQuery = useQuery({ queryKey: ['profile'], queryFn: authApi.getProfile, staleTime: 60_000 });
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('');
    const [page, setPage] = useState(1);
    const [selected, setSelected] = useState(null);
    const profile = profileQuery.data?.data;
    const isSuperAdmin = profile?.role === 'super_admin';
    const clientId = profile?.clientId ? String(profile.clientId) : '';
    const clientsQuery = useQuery({
        queryKey: ['clients', { page, search, status }],
        queryFn: () => clientApi.getClients({ page, limit: 8, search: search.trim() || undefined, isActive: status === 'ACTIVE' ? true : undefined }),
        staleTime: 30_000,
        enabled: isSuperAdmin,
    });
    const catalog = clientsQuery.data?.data ?? {};
    const currentClient = clientId ? [{ id: clientId, name: profile.clientName ?? 'Current client', createdAt: profile.clientCreatedAt, isActive: true }] : [];
    const clients = isSuperAdmin ? (catalog.data ?? []) : currentClient;
    const pageCount = isSuperAdmin ? Math.max(1, catalog.totalPages ?? 1) : 1;
    const refresh = () => { profileQuery.refetch(); clientsQuery.refetch(); };

    if (profileQuery.isPending || (isSuperAdmin && clientsQuery.isPending)) return <LoadingPage />;
    if (profileQuery.error || clientsQuery.error) return <PageStatus isLoading={false} error={profileQuery.error ?? clientsQuery.error} onRetry={refresh} errorText="Failed to load client management data" />;

    return <div className={styles.page}>
        <header className={styles.header}><div><p className={styles.eyebrow}>MANAGEMENT / CLIENTS</p><h1>Clients & API keys</h1><p>Manage connected clients and create ingestion credentials.</p></div><Button variant="outline" size="sm" onClick={refresh} disabled={clientsQuery.isFetching}><Clock3 /> Refresh data</Button></header>
        <section className={styles.toolbar}><div className={styles.search}><Search /><input type="search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search clients or client IDs" aria-label="Search clients" /></div><label className={styles.selectLabel}>Status<select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}><option value="">All statuses</option><option value="ACTIVE">Active</option></select></label><span className={styles.resultCount}>{isSuperAdmin ? (catalog.total ?? clients.length) : clients.length} client records</span></section>
        <section className={styles.tableCard}><div className={styles.tableHeader}><div><p className={styles.eyebrow}>AUTHORIZED SCOPE</p><h2>Connected clients</h2></div><span className={styles.dataNote}>Client catalog</span></div>{clients.length ? <Table><TableHeader><TableRow><TableHead>Client name</TableHead><TableHead>Client ID</TableHead><TableHead>Registration date</TableHead><TableHead>Status</TableHead><TableHead>API keys</TableHead></TableRow></TableHeader><TableBody>{clients.map((client) => <TableRow key={client.id} className={selected?.id === client.id ? styles.selectedRow : ''}><TableCell><strong>{client.name}</strong></TableCell><TableCell><code className={styles.identifier}>{client.id}</code></TableCell><TableCell className={styles.mono}>{formatDate(client.createdAt)}</TableCell><TableCell><span className={client.isActive ? styles.statusGood : styles.statusBad}>{client.isActive ? 'ACTIVE' : 'INACTIVE'}</span></TableCell><TableCell><button className={styles.viewButton} type="button" onClick={() => setSelected(client)}><KeyRound /> Manage keys</button></TableCell></TableRow>)}</TableBody></Table> : <div className={styles.emptyState}><ShieldAlert /><strong>No clients found</strong><span>No client records match the current filters.</span></div>}<div className={styles.pagination}><span>Page {page} of {pageCount}</span><div><button type="button" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page === 1} aria-label="Previous page"><ChevronLeft /></button><button type="button" onClick={() => setPage((value) => Math.min(pageCount, value + 1))} disabled={page === pageCount} aria-label="Next page"><ChevronRight /></button></div></div></section>
        <ApiKeyPanel client={selected} />
        <div className={styles.infoNote}><CheckCircle2 /><span>Only client catalog and API-key creation are enabled. Secret API keys are never displayed in this dashboard.</span></div>
    </div>;
}
