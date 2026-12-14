import { useMemo, useState } from 'react';
import Chart from 'react-apexcharts';
import { BarChart3, Check, ChevronDown, Clock3, Filter, RefreshCw, Server, X } from 'lucide-react';
import { useDashboardQuery } from '../hooks/useDashboardQuery';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, PageStatus, Skeleton } from '../components/ui';
import styles from '../styles/modules/pages/AnalyticsPage.module.scss';

const ranges = [{ value: '1h', label: '1 Hour' }, { value: '24h', label: '24 Hours' }, { value: '7d', label: '7 Days' }, { value: '30d', label: '30 Days' }];
const methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'];

function formatDate(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '—' : date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function aggregateActivity(activity) {
    const buckets = new Map();
    activity.forEach((item) => {
        const key = item.timeBucket ?? item.endpoint ?? 'unknown';
        const current = buckets.get(key) ?? { key, total: 0, failed: 0, latency: 0, latencyWeight: 0 };
        const total = Number(item.totalHits ?? 0);
        current.total += total;
        current.failed += Number(item.errorHits ?? 0);
        current.latency += Number(item.avgLatency ?? 0) * total;
        current.latencyWeight += total;
        buckets.set(key, current);
    });
    return [...buckets.values()].sort((a, b) => new Date(a.key) - new Date(b.key)).map((item) => ({
        ...item,
        success: Math.max(0, item.total - item.failed),
        latency: item.latencyWeight ? item.latency / item.latencyWeight : 0,
        label: formatDate(item.key),
        errorRate: item.total ? (item.failed / item.total) * 100 : 0,
    }));
}

function ChartCard({ title, description, children, className = '' }) {
    return <Card className={styles.chartCard + ' ' + className}><CardHeader><CardTitle>{title}</CardTitle><CardDescription>{description}</CardDescription></CardHeader><CardContent>{children}</CardContent></Card>;
}

function EmptyChart({ message = 'This metric is not available from the current analytics API.' }) {
    return <div className={styles.emptyChart}><BarChart3 /><strong>{message}</strong><span>No synthetic values are shown.</span></div>;
}

function LoadingAnalytics() {
    return <div className={styles.loading}><Skeleton className={styles.loadingTitle} /><Skeleton className={styles.loadingFilters} /><div className={styles.loadingGrid}>{[1, 2, 3, 4].map((item) => <Skeleton key={item} className={styles.loadingCard} />)}</div></div>;
}

function FilterSelect({ label, value, onChange, options, disabled = false }) {
    return <label className={styles.filterField}><span>{label}</span><div><select value={value} onChange={(event) => onChange(event.target.value)} disabled={disabled}><option value="">All {label.toLowerCase()}</option>{options.map((option) => <option key={option} value={option}>{option}</option>)}</select><ChevronDown /></div></label>;
}

export function AnalyticsPage() {
    const [range, setRange] = useState('24h');
    const [method, setMethod] = useState('');
    const [endpoint, setEndpoint] = useState('');
    const [client, setClient] = useState('');
    const [status, setStatus] = useState('');
    const { data, isPending, error, refetch, isFetching, dataUpdatedAt } = useDashboardQuery({ range });
    const payload = data?.data ?? {};
    const allActivity = payload.recentActivity ?? [];
    const allEndpoints = payload.topEndpoints ?? [];
    const clients = useMemo(() => [...new Set(allActivity.map((item) => item.serviceName).filter(Boolean))].sort(), [allActivity]);
    const endpointOptions = useMemo(() => [...new Set([...allActivity.map((item) => item.endpoint), ...allEndpoints.map((item) => item.endpoint)].filter(Boolean))].sort(), [allActivity, allEndpoints]);
    const filteredActivity = useMemo(() => allActivity.filter((item) => (!method || item.method === method) && (!endpoint || item.endpoint === endpoint) && (!client || item.serviceName === client)), [allActivity, method, endpoint, client]);
    const filteredEndpoints = useMemo(() => allEndpoints.filter((item) => (!method || item.method === method) && (!endpoint || item.endpoint === endpoint) && (!client || item.serviceName === client)), [allEndpoints, method, endpoint, client]);
    const buckets = useMemo(() => aggregateActivity(filteredActivity), [filteredActivity]);
    const activeFilters = [method, endpoint, client, status].filter(Boolean).length;
    const chartOptions = (categories, colors, horizontal = false) => ({ chart: { toolbar: { show: false }, background: 'transparent' }, dataLabels: { enabled: false }, stroke: { curve: 'straight', width: 3 }, colors, grid: { borderColor: '#d2cabb', strokeDashArray: 4 }, xaxis: { categories, labels: { style: { colors: '#555', fontFamily: 'JetBrains Mono' } } }, yaxis: { labels: { style: { colors: '#555', fontFamily: 'JetBrains Mono' } } }, legend: { position: 'top', labels: { colors: '#171717' } }, tooltip: { theme: 'light' }, plotOptions: { bar: { horizontal, borderRadius: 0 } } });
    const trafficOptions = chartOptions(buckets.map((item) => item.label), ['#171717', '#4b9d39', '#ff6b6b']);
    const trafficSeries = [{ name: 'Total requests', data: buckets.map((item) => item.total) }, { name: 'Successful requests', data: buckets.map((item) => item.success) }, { name: 'Failed requests', data: buckets.map((item) => item.failed) }];
    const methodsData = useMemo(() => methods.map((name) => ({ name, value: filteredActivity.filter((item) => item.method === name).reduce((sum, item) => sum + Number(item.totalHits ?? 0), 0) })).filter((item) => item.value > 0), [filteredActivity]);
    const clientData = useMemo(() => [...filteredActivity.reduce((map, item) => map.set(item.serviceName, (map.get(item.serviceName) ?? 0) + Number(item.totalHits ?? 0)), new Map())].map(([name, value]) => ({ name, value })).filter((item) => item.name), [filteredActivity]);
    const latencyOptions = chartOptions(buckets.map((item) => item.label), ['#c6a5ff']);
    const endpointOptionsChart = chartOptions(filteredEndpoints.map((item) => item.endpoint), ['#ffd84d'], true);
    const outcomeValues = [Number(payload.stats?.successHits ?? 0), Number(payload.stats?.errorHits ?? 0)];
    const outcomeOptions = { labels: ['Successful requests', 'Failed requests'], colors: ['#b8f28b', '#ff6b6b'], legend: { position: 'bottom', labels: { colors: '#171717' } }, dataLabels: { enabled: true }, plotOptions: { pie: { donut: { size: '68%', labels: { show: true, total: { show: true, label: 'Requests', color: '#171717' } } } } }, tooltip: { theme: 'light' } };

    if (isPending) return <LoadingAnalytics />;
    if (error || !data) return <PageStatus isLoading={false} error={error ?? new Error('No analytics response')} onRetry={refetch} errorText="Failed to load API analytics" />;

    return <div className={styles.page}>
        <header className={styles.header}><div><p className={styles.eyebrow}>DETAILED TELEMETRY / {range.toUpperCase()}</p><h1>API Analytics</h1><p>Understand traffic patterns, performance and API behavior.</p></div><div className={styles.headerActions}><span className={styles.updated}><Clock3 /> {dataUpdatedAt ? new Date(dataUpdatedAt).toLocaleString() : 'Not updated yet'}</span><button className={styles.refreshButton} type="button" onClick={() => refetch()} disabled={isFetching}><RefreshCw className={isFetching ? styles.spinning : ''} /> Refresh</button></div></header>
        <section className={styles.filters}><div className={styles.filterHeading}><Filter /><strong>FILTERS</strong>{activeFilters > 0 && <span>{activeFilters} active</span>}</div><div className={styles.filterControls}><label className={styles.filterField}><span>Date range</span><div><select value={range} onChange={(event) => setRange(event.target.value)}>{ranges.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select><ChevronDown /></div></label><FilterSelect label="HTTP method" value={method} onChange={setMethod} options={methods} /><FilterSelect label="Endpoint" value={endpoint} onChange={setEndpoint} options={endpointOptions} /><FilterSelect label="Client / service" value={client} onChange={setClient} options={clients} /><FilterSelect label="Status code" value={status} onChange={setStatus} options={[]} disabled /><button className={styles.clearButton} type="button" onClick={() => { setMethod(''); setEndpoint(''); setClient(''); setStatus(''); }} disabled={activeFilters === 0}><X /> Clear filters</button></div><div className={styles.filterNote}><Check /> Date filtering is server-backed. Other available filters narrow the returned analytics rows; status-code filtering requires a backend status aggregation endpoint.</div></section>
        <div className={styles.chartGrid}><ChartCard title="Requests over time" description="Total, successful, and failed requests from processed time buckets." className={styles.wide}>{buckets.length ? <Chart options={trafficOptions} series={trafficSeries} type="area" height={340} /> : <EmptyChart message="No request trend data for this selection." />}</ChartCard><ChartCard title="Response outcome distribution" description="The backend currently exposes success and error aggregates, not individual HTTP classes.">{outcomeValues.some(Boolean) ? <Chart options={outcomeOptions} series={outcomeValues} type="donut" height={300} /> : <EmptyChart message="No response outcome data for this selection." />}</ChartCard></div>
        <div className={styles.chartGrid}><ChartCard title="Requests by HTTP method" description="Volume grouped by method in the returned telemetry.">{methodsData.length ? <Chart options={chartOptions(methodsData.map((item) => item.name), ['#9ec5ff'])} series={[{ name: 'Requests', data: methodsData.map((item) => item.value) }]} type="bar" height={300} /> : <EmptyChart message="No HTTP method data for this selection." />}</ChartCard><ChartCard title="Average response time" description="Weighted average latency across processed endpoint metrics.">{buckets.length ? <Chart options={latencyOptions} series={[{ name: 'Average latency (ms)', data: buckets.map((item) => Number(item.latency.toFixed(2))) }]} type="line" height={300} /> : <EmptyChart message="No latency data for this selection." />}</ChartCard><ChartCard title="Error rate trends" description="Failed requests divided by total requests per time bucket.">{buckets.length ? <Chart options={chartOptions(buckets.map((item) => item.label), ['#ff6b6b'])} series={[{ name: 'Error rate (%)', data: buckets.map((item) => Number(item.errorRate.toFixed(2))) }]} type="area" height={300} /> : <EmptyChart message="No error trend data for this selection." />}</ChartCard><ChartCard title="Traffic by client / service" description="The current analytics response exposes service names, not client IDs.">{clientData.length ? <Chart options={chartOptions(clientData.map((item) => item.name), ['#c6a5ff'])} series={[{ name: 'Requests', data: clientData.map((item) => item.value) }]} type="bar" height={300} /> : <EmptyChart message="No service distribution data for this selection." />}</ChartCard></div>
        <ChartCard title="Endpoint performance comparison" description="Top endpoints ranked by total requests with the current filters applied.">{filteredEndpoints.length ? <Chart options={endpointOptionsChart} series={[{ name: 'Requests', data: filteredEndpoints.map((item) => Number(item.totalHits ?? 0)) }]} type="bar" height={Math.max(260, filteredEndpoints.length * 58)} /> : <EmptyChart message="No endpoint comparison data for this selection." />}</ChartCard>
        <div className={styles.unavailable}><Server /><div><strong>Unavailable from current backend contract</strong><span>Separate 2xx / 3xx / 4xx / 5xx distribution and raw HTTP status filtering are not generated because the analytics API does not return those fields.</span></div></div>
    </div>;
}
