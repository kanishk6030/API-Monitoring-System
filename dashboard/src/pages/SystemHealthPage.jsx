import { useQuery } from '@tanstack/react-query';
import { Activity, ArrowDown, ArrowRight, CircleHelp, Clock3, Database, HeartPulse, Layers3, Radio, RefreshCw, Server, Workflow } from 'lucide-react';
import { systemApi } from '../api/api';
import { Button, Card, CardContent, CardHeader, CardTitle, PageStatus, Skeleton } from '../components/ui';
import styles from '../styles/modules/pages/SystemHealthPage.module.scss';

const services = [
    { name: 'Express.js API', icon: Server, key: 'express', metrics: ['Overall service status', 'Uptime'], detail: 'Reported by /health' },
    { name: 'MongoDB', icon: Database, key: 'mongodb', metrics: ['Connection state'], detail: 'Individual health is not exposed' },
    { name: 'PostgreSQL', icon: Database, key: 'postgres', metrics: ['Connection state'], detail: 'Individual health is not exposed' },
    { name: 'RabbitMQ', icon: Radio, key: 'rabbitmq', metrics: ['Connection state'], detail: 'Individual health is not exposed' },
    { name: 'Background Processor', icon: Workflow, key: 'processor', metrics: ['Consumer state'], detail: 'Individual health is not exposed' },
];

function formatUptime(seconds) {
    if (!Number.isFinite(Number(seconds))) return '—';
    const totalMinutes = Math.floor(Number(seconds) / 60);
    const days = Math.floor(totalMinutes / 1440);
    const hours = Math.floor((totalMinutes % 1440) / 60);
    const minutes = totalMinutes % 60;
    return [days ? (days + 'd') : '', hours ? (hours + 'h') : '', minutes + 'm'].filter(Boolean).join(' ');
}

function HealthSkeleton() {
    return <div className={styles.loading}><Skeleton className={styles.loadingTitle} /><Skeleton className={styles.loadingBanner} /><div className={styles.loadingCards}>{services.map((service) => <Skeleton key={service.key} className={styles.loadingCard} />)}</div></div>;
}

function StatusPill({ state }) {
    return <span className={state === 'healthy' ? styles.healthy : styles.unknown}>{state === 'healthy' ? 'HEALTHY' : 'NOT REPORTED'}</span>;
}

export function SystemHealthPage() {
    const healthQuery = useQuery({ queryKey: ['system-health'], queryFn: systemApi.getHealth, refetchInterval: 30_000 });
    if (healthQuery.isPending) return <HealthSkeleton />;
    if (healthQuery.error) return <PageStatus isLoading={false} error={healthQuery.error} onRetry={healthQuery.refetch} errorText="Unable to read infrastructure health" />;

    const payload = healthQuery.data?.data ?? {};
    const expressHealthy = payload.status === 'healthy';
    const lastCheck = payload.timestamp ? new Date(payload.timestamp).toLocaleString() : '—';
    return <div className={styles.page}>
        <header className={styles.header}><div><p className={styles.eyebrow}>OBSERVABILITY / INFRASTRUCTURE</p><h1>Infrastructure Health</h1><p>Monitor the health of your API monitoring infrastructure.</p></div><Button variant="outline" size="sm" onClick={() => healthQuery.refetch()} disabled={healthQuery.isFetching}><RefreshCw className={healthQuery.isFetching ? styles.spinning : ''} /> Refresh health</Button></header>
        <section className={styles.aggregate}><div className={styles.aggregateIcon}><HeartPulse /></div><div><strong>Aggregate API health: {expressHealthy ? 'Healthy' : 'Unavailable'}</strong><span>Last aggregate check: {lastCheck}</span></div><StatusPill state={expressHealthy ? 'healthy' : 'unknown'} /></section>
        <section><div className={styles.sectionHeading}><div><p className={styles.eyebrow}>SERVICE INVENTORY</p><h2>Infrastructure services</h2></div><Clock3 /></div><div className={styles.serviceGrid}>{services.map((service) => { const Icon = service.icon; const isExpress = service.key === 'express'; return <Card className={styles.serviceCard} key={service.key}><CardHeader><div className={styles.serviceHeader}><div className={styles.serviceIcon}><Icon /></div><StatusPill state={isExpress && expressHealthy ? 'healthy' : 'unknown'} /></div><CardTitle>{service.name}</CardTitle></CardHeader><CardContent><p className={styles.serviceDetail}>{service.detail}</p><ul>{service.metrics.map((metric) => <li key={metric}><span>{metric}</span><strong>{isExpress && metric === 'Uptime' ? formatUptime(payload.uptime) : isExpress ? 'Healthy' : '—'}</strong></li>)}</ul><div className={styles.checkedAt}><Clock3 /> Last health check <span>{isExpress ? lastCheck : 'Not exposed'}</span></div></CardContent></Card>; })}</div></section>
        <section><div className={styles.sectionHeading}><div><p className={styles.eyebrow}>SYSTEM FLOW</p><h2>Architecture</h2></div><Layers3 /></div><div className={styles.architecture}><div className={styles.archColumn}><div className={styles.archNode}><Activity /><span>Monitored APIs</span><small>Telemetry source</small></div><ArrowDown /><div className={styles.archNode}><Server /><span>Express API</span><StatusPill state={expressHealthy ? 'healthy' : 'unknown'} /></div><ArrowDown /><div className={styles.archNode}><Radio /><span>RabbitMQ</span><StatusPill state="unknown" /></div><ArrowDown /><div className={styles.archNode}><Workflow /><span>Background Processor</span><StatusPill state="unknown" /></div><ArrowDown /><div className={styles.archSplit}><div className={styles.archNode}><Database /><span>MongoDB</span><StatusPill state="unknown" /></div><div className={styles.archNode}><Database /><span>PostgreSQL</span><StatusPill state="unknown" /></div></div><ArrowRight className={styles.flowArrow} /><div className={styles.archNode}><HeartPulse /><span>React Dashboard</span><small>Current frontend</small></div></div></div></section>
        <div className={styles.note}><CircleHelp /><span>The backend currently exposes one aggregate <code>/health</code> response. A healthy response verifies the API process, not each database, queue, or processor independently.</span></div>
    </div>;
}
