import { useMemo, useState } from 'react';
import { CheckCircle2, Clock3, RefreshCw, Server, ShieldAlert, Sparkles } from 'lucide-react';
import { useDashboardQuery } from '../hooks/useDashboardQuery';
import StatsGrid from '../components/StatsGrid';
import { ApiHitsChart, StatusDistributionChart } from '../components/charts';
import { Button, PageStatus, Skeleton, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui';
import styles from '../styles/modules/pages/OverviewPage.module.scss';

const ranges = [{ value: '1h', label: '1 Hour' }, { value: '24h', label: '24 Hours' }, { value: '7d', label: '7 Days' }, { value: '30d', label: '30 Days' }];

function formatDate(value, withDate = false) {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return withDate ? date.toLocaleString() : date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function LoadingOverview() {
    return <div className={styles.loadingGrid} aria-label="Loading overview"><div className={styles.loadingHeader}><Skeleton className={styles.skeletonTitle} /><Skeleton className={styles.skeletonButton} /></div><div className={styles.loadingKpis}>{[1, 2, 3, 4].map((item) => <Skeleton key={item} className={styles.skeletonKpi} />)}</div><div className={styles.loadingPanels}><Skeleton className={styles.skeletonChart} /><Skeleton className={styles.skeletonChart} /></div></div>;
}

function OverviewTables({ endpoints, activity }) {
    return <div className={styles.tablesGrid}>
        <section className={styles.tableSection}><div className={styles.sectionHeading}><div><p className={styles.sectionEyebrow}>RANKED PERFORMANCE</p><h2>Top endpoints</h2></div><Server /></div>{endpoints.length === 0 ? <div className={styles.emptyState}><ShieldAlert /><strong>No endpoint traffic yet</strong><span>Endpoint rankings appear after telemetry is processed.</span></div> : <Table><TableHeader><TableRow><TableHead>Method</TableHead><TableHead>Endpoint</TableHead><TableHead>Total requests</TableHead><TableHead>Avg latency</TableHead><TableHead>Error rate</TableHead><TableHead>Status</TableHead></TableRow></TableHeader><TableBody>{endpoints.map((endpoint) => <TableRow key={endpoint.endpoint + endpoint.method}><TableCell><span className={styles.method}>{endpoint.method}</span></TableCell><TableCell><code>{endpoint.endpoint}</code></TableCell><TableCell className={styles.number}>{Number(endpoint.totalHits ?? 0).toLocaleString()}</TableCell><TableCell className={styles.number}>{endpoint.avgLatency ?? '—'} ms</TableCell><TableCell className={styles.number}>{endpoint.errorRate ?? '—'}%</TableCell><TableCell><span className={Number(endpoint.errorRate ?? 0) > 0 ? styles.statusBad : styles.statusGood}>{Number(endpoint.errorRate ?? 0) > 0 ? 'DEGRADED' : 'HEALTHY'}</span></TableCell></TableRow>)}</TableBody></Table>}</section>
        <section className={styles.tableSection}><div className={styles.sectionHeading}><div><p className={styles.sectionEyebrow}>LATEST PROCESSED EVENTS</p><h2>Recent activity</h2></div><Clock3 /></div>{activity.length === 0 ? <div className={styles.emptyState}><Clock3 /><strong>No recent activity</strong><span>Processed time-series metrics will appear here.</span></div> : <Table><TableHeader><TableRow><TableHead>Timestamp</TableHead><TableHead>Method</TableHead><TableHead>Endpoint</TableHead><TableHead>Status code</TableHead><TableHead>Response time</TableHead><TableHead>Service</TableHead></TableRow></TableHeader><TableBody>{activity.slice(0, 12).map((event, index) => <TableRow key={(event.timeBucket ?? 'event') + event.endpoint + index}><TableCell className={styles.mono}>{formatDate(event.timeBucket, true)}</TableCell><TableCell><span className={styles.method}>{event.method ?? '—'}</span></TableCell><TableCell><code>{event.endpoint ?? '—'}</code></TableCell><TableCell className={styles.unavailable}>—</TableCell><TableCell className={styles.number}>{event.avgLatency ?? '—'} ms</TableCell><TableCell>{event.serviceName ?? '—'}</TableCell></TableRow>)}</TableBody></Table>}</section>
    </div>;
}

export function OverviewPage() {
    const [range, setRange] = useState('24h');
    const { data, isPending, error, refetch, isFetching, dataUpdatedAt } = useDashboardQuery({ range });
    const payload = data?.data ?? {};
    const stats = payload.stats ?? null;
    const endpoints = payload.topEndpoints ?? [];
    const activity = payload.recentActivity ?? [];
    const trafficData = useMemo(() => {
        const buckets = new Map();
        activity.forEach((item) => {
            const key = item.timeBucket ?? item.endpoint ?? 'unknown';
            const current = buckets.get(key) ?? { key, total: 0, failed: 0 };
            current.total += Number(item.totalHits ?? 0);
            current.failed += Number(item.errorHits ?? 0);
            buckets.set(key, current);
        });
        return [...buckets.values()].sort((a, b) => new Date(a.key) - new Date(b.key)).map((item) => ({ ...item, success: Math.max(0, item.total - item.failed), label: formatDate(item.key) }));
    }, [activity]);
    const statusData = useMemo(() => stats ? { labels: ['Successful requests', 'Failed requests'], values: [Number(stats.successHits ?? 0), Number(stats.errorHits ?? 0)] } : null, [stats]);
    if (isPending) return <LoadingOverview />;
    if (error || !data) return <PageStatus isLoading={false} error={error ?? new Error('No dashboard response')} onRetry={refetch} errorText="Failed to load dashboard data" />;
    return <div className={styles.page}>
        <header className={styles.header}><div><p className={styles.eyebrow}><Sparkles /> LIVE WORKSPACE</p><h1>API Monitoring Overview</h1><p className={styles.subtitle}>Monitor your API ecosystem, traffic and infrastructure performance.</p></div><div className={styles.headerControls}><div className={styles.rangeSelector} role="group" aria-label="Date range">{ranges.map((item) => <button key={item.value} type="button" className={range === item.value ? styles.rangeActive : ''} onClick={() => setRange(item.value)}>{item.label}</button>)}</div><Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}><RefreshCw className={isFetching ? styles.spinning : ''} /> Refresh</Button><span className={styles.updated}><Clock3 /> {dataUpdatedAt ? ('Updated ' + formatDate(dataUpdatedAt, true)) : 'Not updated yet'}</span></div></header>
        <StatsGrid stats={stats} />
        <div className={styles.chartGrid}><ApiHitsChart data={trafficData} /><StatusDistributionChart data={statusData} /></div>
        <OverviewTables endpoints={endpoints} activity={activity} />
        <div className={styles.note}><CheckCircle2 /><span>Availability and HTTP 2xx/3xx/4xx/5xx distributions are not shown because the current analytics API does not expose uptime or per-status-class data.</span></div>
    </div>;
}
