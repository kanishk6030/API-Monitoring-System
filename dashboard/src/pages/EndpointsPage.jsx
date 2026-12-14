import { useMemo, useState } from 'react';
import { ArrowUpDown, BarChart3, CheckCircle2, ChevronLeft, ChevronRight, Clock3, Search, X } from 'lucide-react';
import { useDashboardQuery } from '../hooks/useDashboardQuery';
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, PageStatus, Skeleton, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui';
import styles from '../styles/modules/pages/EndpointsPage.module.scss';

const pageSize = 8;
const methodOptions = ['', 'GET', 'POST', 'PUT', 'PATCH', 'DELETE'];
const methodClasses = { GET: styles.get, POST: styles.post, PUT: styles.put, PATCH: styles.patch, DELETE: styles.delete };

function formatNumber(value) { return Number(value ?? 0).toLocaleString(); }
function formatTime(value) { if (!value) return '—'; const date = new Date(value); return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString(); }
function statusFor(endpoint) { return Number(endpoint.errorRate ?? 0) > 0 ? 'DEGRADED' : 'HEALTHY'; }
function LoadingPage() { return <div className={styles.loading}><Skeleton className={styles.loadingTitle} /><Skeleton className={styles.loadingToolbar} /><Skeleton className={styles.loadingTable} /></div>; }

function EndpointDrawer({ endpoint, activity, onClose }) {
    if (!endpoint) return null;
    const history = activity.filter((item) => item.endpoint === endpoint.endpoint && (!endpoint.method || item.method === endpoint.method));
    const total = Number(endpoint.totalHits ?? 0);
    const failed = Number(endpoint.errorHits ?? 0);
    const successful = Math.max(0, total - failed);
    const successWidth = (total ? (successful / total) * 100 : 0) + '%';
    const failedWidth = (total ? (failed / total) * 100 : 0) + '%';
    return <div className={styles.drawerBackdrop} role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
        <aside className={styles.drawer} role="dialog" aria-modal="true" aria-labelledby="endpoint-detail-title">
            <header className={styles.drawerHeader}><div><p className={styles.eyebrow}>ENDPOINT DETAIL</p><h2 id="endpoint-detail-title"><code>{endpoint.endpoint}</code></h2></div><button className={styles.closeButton} type="button" onClick={onClose} aria-label="Close endpoint details"><X /></button></header>
            <div className={styles.drawerContent}>
                <div className={styles.detailMeta}><span className={methodClasses[endpoint.method] ?? styles.method}>{endpoint.method}</span><span className={statusFor(endpoint) === 'HEALTHY' ? styles.statusGood : styles.statusBad}>{statusFor(endpoint)}</span></div>
                <div className={styles.detailStats}><div><span>Total requests</span><strong>{formatNumber(total)}</strong></div><div><span>Successful</span><strong>{formatNumber(successful)}</strong></div><div><span>Failed</span><strong>{formatNumber(failed)}</strong></div><div><span>Avg latency</span><strong>{endpoint.avgLatency ?? '—'} ms</strong></div></div>
                <Card className={styles.detailCard}><CardHeader><CardTitle>Status distribution</CardTitle><CardDescription>Aggregate response outcomes available for this endpoint.</CardDescription></CardHeader><CardContent><div className={styles.outcomeBar}><span style={{ width: successWidth }} /><i style={{ width: failedWidth }} /></div><div className={styles.outcomeLegend}><span><b className={styles.successDot} /> Successful {formatNumber(successful)}</span><span><b className={styles.failedDot} /> Failed {formatNumber(failed)}</span></div><p className={styles.dataNote}>Per-status-class buckets (2xx/3xx/4xx/5xx) are not exposed by the current analytics API.</p></CardContent></Card>
                <section className={styles.history}><div className={styles.sectionHeading}><div><p className={styles.eyebrow}>TIME-SERIES ROWS</p><h3>Request history</h3></div><Clock3 /></div>{history.length === 0 ? <div className={styles.emptyState}><BarChart3 /><span>No request history is available for this endpoint.</span></div> : <Table><TableHeader><TableRow><TableHead>Timestamp</TableHead><TableHead>Requests</TableHead><TableHead>Errors</TableHead><TableHead>Latency</TableHead></TableRow></TableHeader><TableBody>{history.map((item, index) => <TableRow key={(item.timeBucket ?? 'bucket') + index}><TableCell className={styles.mono}>{formatTime(item.timeBucket)}</TableCell><TableCell className={styles.mono}>{formatNumber(item.totalHits)}</TableCell><TableCell className={styles.mono}>{formatNumber(item.errorHits)}</TableCell><TableCell className={styles.mono}>{item.avgLatency ?? '—'} ms</TableCell></TableRow>)}</TableBody></Table>}</section>
                <section className={styles.history}><div className={styles.sectionHeading}><div><p className={styles.eyebrow}>PROCESSED TELEMETRY</p><h3>Recent activity</h3></div><CheckCircle2 /></div>{history.length === 0 ? <div className={styles.emptyState}><span>No recent activity is available.</span></div> : <div className={styles.activityList}>{history.slice(0, 6).map((item, index) => <div className={styles.activityItem} key={(item.timeBucket ?? 'activity') + index}><span className={methodClasses[item.method] ?? styles.method}>{item.method ?? '—'}</span><code>{formatTime(item.timeBucket)}</code><strong>{item.avgLatency ?? '—'} ms</strong><span>{item.serviceName ?? 'Service unavailable'}</span></div>)}</div>}</section>
            </div>
        </aside>
    </div>;
}

export function EndpointsPage() {
    const { data, isPending, error, refetch, isFetching } = useDashboardQuery({ range: '24h' });
    const [search, setSearch] = useState('');
    const [method, setMethod] = useState('');
    const [sort, setSort] = useState('requests');
    const [page, setPage] = useState(1);
    const [selected, setSelected] = useState(null);
    const endpoints = data?.data?.topEndpoints ?? [];
    const activity = data?.data?.recentActivity ?? [];
    const filteredEndpoints = useMemo(() => endpoints.filter((endpoint) => (!method || endpoint.method === method) && (!search || endpoint.endpoint.toLowerCase().includes(search.toLowerCase()) || endpoint.serviceName?.toLowerCase().includes(search.toLowerCase()))).sort((a, b) => sort === 'latency' ? Number(b.avgLatency ?? 0) - Number(a.avgLatency ?? 0) : Number(b.totalHits ?? 0) - Number(a.totalHits ?? 0)), [endpoints, method, search, sort]);
    const pageCount = Math.max(1, Math.ceil(filteredEndpoints.length / pageSize));
    const visibleEndpoints = filteredEndpoints.slice((page - 1) * pageSize, page * pageSize);
    const lastActivity = (endpoint) => activity.filter((item) => item.endpoint === endpoint.endpoint).sort((a, b) => new Date(b.timeBucket) - new Date(a.timeBucket))[0]?.timeBucket;

    if (isPending) return <LoadingPage />;
    if (error || !data) return <PageStatus isLoading={false} error={error ?? new Error('No endpoint response')} onRetry={refetch} errorText="Failed to load endpoints" />;
    return <div className={styles.page}>
        <header className={styles.header}><div><p className={styles.eyebrow}>MONITORING / ENDPOINTS</p><h1>Endpoint Explorer</h1><p>Monitor and analyze the performance of your API endpoints.</p></div><Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}><Clock3 className={isFetching ? styles.spinning : ''} /> Refresh data</Button></header>
        <section className={styles.toolbar}><div className={styles.search}><Search /><input type="search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search endpoint path or service" aria-label="Search endpoints" /></div><label className={styles.selectLabel}>Method<select value={method} onChange={(event) => { setMethod(event.target.value); setPage(1); }}>{methodOptions.map((item) => <option key={item} value={item}>{item || 'All methods'}</option>)}</select></label><label className={styles.selectLabel}>Sort by<select value={sort} onChange={(event) => setSort(event.target.value)}><option value="requests">Request volume</option><option value="latency">Latency</option></select></label><span className={styles.resultCount}>{filteredEndpoints.length} endpoints returned</span></section>
        <section className={styles.tableCard}><div className={styles.tableHeader}><div><p className={styles.eyebrow}>RANKED BACKEND RESULTS</p><h2>Endpoint performance</h2></div><span className={styles.dataNote}>Current API returns top-ranked endpoints.</span></div>{visibleEndpoints.length === 0 ? <div className={styles.emptyState}><BarChart3 /><strong>No matching endpoints</strong><span>Try clearing the search or method filter.</span></div> : <Table><TableHeader><TableRow><TableHead>HTTP method</TableHead><TableHead>Endpoint path</TableHead><TableHead>Total requests</TableHead><TableHead>Avg response time</TableHead><TableHead>Error rate</TableHead><TableHead>Last activity</TableHead><TableHead>Status</TableHead></TableRow></TableHeader><TableBody>{visibleEndpoints.map((endpoint) => <TableRow key={endpoint.endpoint + endpoint.method} onClick={() => setSelected(endpoint)} className={styles.clickable}><TableCell><span className={methodClasses[endpoint.method] ?? styles.method}>{endpoint.method}</span></TableCell><TableCell><code className={styles.endpointPath}>{endpoint.endpoint}</code><small>{endpoint.serviceName}</small></TableCell><TableCell className={styles.mono}>{formatNumber(endpoint.totalHits)}</TableCell><TableCell className={styles.mono}>{endpoint.avgLatency ?? '—'} ms</TableCell><TableCell className={styles.mono}>{endpoint.errorRate ?? '—'}%</TableCell><TableCell className={styles.mono}>{formatTime(lastActivity(endpoint))}</TableCell><TableCell><span className={statusFor(endpoint) === 'HEALTHY' ? styles.statusGood : styles.statusBad}>{statusFor(endpoint)}</span></TableCell></TableRow>)}</TableBody></Table>}<div className={styles.pagination}><span>Page {page} of {pageCount}</span><div><button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1} aria-label="Previous page"><ChevronLeft /></button><button type="button" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={page === pageCount} aria-label="Next page"><ChevronRight /></button></div></div></section>
        <div className={styles.infoNote}><ArrowUpDown /><span>Click any endpoint to inspect its real aggregate metrics, processed time-series history, and recent activity.</span></div>
        <EndpointDrawer endpoint={selected} activity={activity} onClose={() => setSelected(null)} />
    </div>;
}
