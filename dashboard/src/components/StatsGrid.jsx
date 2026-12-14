import { AlertTriangle, CheckCircle2, Clock3, Send } from 'lucide-react';
import { MetricCard } from './ui';
import styles from '../styles/modules/StatsGrid.module.scss';

function formatNumber(value) {
    return Number(value ?? 0).toLocaleString();
}

function StatsGrid({ stats }) {
    const total = Number(stats?.totalHits ?? 0);
    const successful = Number(stats?.successHits ?? 0);
    const failed = Number(stats?.errorHits ?? 0);
    const cards = [
        { label: 'Total API Requests', value: formatNumber(total), detail: 'Selected time range', icon: Send },
        { label: 'Successful Requests', value: formatNumber(successful), detail: ((total ? (successful / total) * 100 : 0).toFixed(1) + '% of requests'), icon: CheckCircle2 },
        { label: 'Failed Requests', value: formatNumber(failed), detail: (Number(stats?.errorRate ?? 0).toFixed(2) + '% error rate'), icon: AlertTriangle },
        { label: 'Average Response Time', value: (Number(stats?.avgLatency ?? 0).toFixed(2) + ' ms'), detail: 'Aggregated endpoint latency', icon: Clock3 },
    ];
    return <div className={styles.container}>{cards.map((card) => <MetricCard key={card.label} {...card} />)}</div>;
}

export default StatsGrid;
