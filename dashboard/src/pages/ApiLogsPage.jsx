import { useMemo, useState } from 'react';
import { AlertCircle, Clock3, RefreshCw, Search } from 'lucide-react';
import { useDashboardQuery } from '../hooks/useDashboardQuery';
import { Button, PageStatus, Skeleton, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui';
import styles from '../styles/modules/pages/ApiLogsPage.module.scss';

const ranges = [{ value: '1h', label: '1 hour' }, { value: '24h', label: '24 hours' }, { value: '7d', label: '7 days' }, { value: '30d', label: '30 days' }];

function formatDate(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString();
}

function formatNumber(value) {
    return Number(value ?? 0).toLocaleString();
}

function LogsLoading() {
    return <div className={styles.loading}><Skeleton className={styles.loadingHeader} /><Skeleton className={styles.loadingTable} /></div>;
}

export function ApiLogsPage() {
    const [range, setRange] = useState('24h');
    const [method, setMethod] = useState('');
    const [search, setSearch] = useState('');
    const { data, isPending, error, refetch, isFetching, dataUpdatedAt } = useDashboardQuery({ range });
    const activity = data?.data?.recentActivity ?? [];
    const visibleActivity = useMemo(() => activity.filter((item) => {
        const matchesMethod = !method || item.method === method;
        const query = search.trim().toLowerCase();
        const matchesSearch = !query || item.endpoint?.toLowerCase().includes(query) || item.serviceName?.toLowerCase().includes(query);
        return matchesMethod && matchesSearch;
    }), [activity, method, search]);

    if (isPending) return <LogsLoading />;
    if (error) return <PageStatus isLoading={false} error={error} onRetry={refetch} errorText="Failed to load API logs" />;

    return (
        <div className={styles.page}>
            <header className={styles.header}>
                <div><p className={styles.eyebrow}>MONITORING / API LOGS</p><h1>API Logs</h1><p>Inspect the request activity currently exposed by the analytics service.</p></div>
                <div className={styles.headerActions}><span className={styles.updated}><Clock3 /> {dataUpdatedAt ? formatDate(dataUpdatedAt) : 'Not updated yet'}</span><Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}><RefreshCw className={isFetching ? styles.spinning : ''} /> Refresh</Button></div>
            </header>
            <div className={styles.note}><AlertCircle /> The backend provides aggregated activity buckets, not raw request records or individual status codes. This table shows only the fields available from that contract.</div>
            <div className={styles.toolbar}>
                <label className={styles.search}><Search /><span className={styles.srOnly}>Search activity</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search endpoint or service" /></label>
                <label className={styles.selectLabel}>Time range<select value={range} onChange={(event) => setRange(event.target.value)}>{ranges.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
                <label className={styles.selectLabel}>Method<select value={method} onChange={(event) => setMethod(event.target.value)}><option value="">All methods</option>{[...new Set(activity.map((item) => item.method).filter(Boolean))].sort().map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
                <span className={styles.resultCount}>{visibleActivity.length} activity buckets</span>
            </div>
            <section className={styles.tableCard} aria-label="API activity logs">
                {visibleActivity.length === 0 ? <div className={styles.emptyState}><AlertCircle /><strong>No activity available</strong><span>Try another range or clear the filters.</span></div> : <Table><TableHeader><TableRow><TableHead>Time bucket</TableHead><TableHead>Method</TableHead><TableHead>Endpoint</TableHead><TableHead>Service</TableHead><TableHead>Total</TableHead><TableHead>Errors</TableHead><TableHead>Avg latency</TableHead></TableRow></TableHeader><TableBody>{visibleActivity.map((item, index) => <TableRow key={`${item.timeBucket}-${item.endpoint}-${item.method}-${index}`}><TableCell className={styles.mono}>{formatDate(item.timeBucket)}</TableCell><TableCell><span className={styles.method}>{item.method || '—'}</span></TableCell><TableCell><code className={styles.endpoint}>{item.endpoint || '—'}</code></TableCell><TableCell>{item.serviceName || '—'}</TableCell><TableCell className={styles.mono}>{formatNumber(item.totalHits)}</TableCell><TableCell className={styles.mono}>{formatNumber(item.errorHits)}</TableCell><TableCell className={styles.mono}>{Number(item.avgLatency ?? 0).toFixed(2)} ms</TableCell></TableRow>)}</TableBody></Table>}
            </section>
        </div>
    );
}
