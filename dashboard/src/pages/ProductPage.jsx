import {
    Activity,
    ArrowRight,
    BarChart3,
    Bell,
    BookOpen,
    CircleAlert,
    Gauge,
    KeyRound,
    Plus,
    Timer,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui';
import styles from '../styles/modules/pages/PageComponents.module.scss';

const pageContent = {
    traffic: {
        title: 'Traffic',
        description: 'Understand request volume and traffic patterns across your APIs.',
        icon: Activity,
        action: 'View live traffic',
        emptyTitle: 'Traffic analytics',
        emptyText: 'Your traffic trends, request volume, and success rate will appear here as events are collected.',
        steps: ['Choose a time range', 'Compare request volume', 'Inspect traffic spikes'],
    },
    endpoints: {
        title: 'Endpoints',
        description: 'Find your most active endpoints and optimize their performance.',
        icon: BarChart3,
        action: 'Explore endpoints',
        emptyTitle: 'Endpoint performance',
        emptyText: 'See hit counts, response times, and error rates for every monitored endpoint.',
        steps: ['Rank endpoints by traffic', 'Review average latency', 'Identify slow routes'],
    },
    'status-codes': {
        title: 'Status codes',
        description: 'See how your APIs respond across successful and failed requests.',
        icon: Gauge,
        action: 'View status breakdown',
        emptyTitle: 'Response health',
        emptyText: 'Track 2xx, 4xx, and 5xx responses to understand the health of your API surface.',
        steps: ['Review response distribution', 'Spot elevated errors', 'Drill into affected routes'],
    },
    latency: {
        title: 'Latency',
        description: 'Monitor response times and keep your APIs fast for customers.',
        icon: Timer,
        action: 'View latency trends',
        emptyTitle: 'Latency insights',
        emptyText: 'Track average, minimum, and maximum response times over time.',
        steps: ['Set a performance baseline', 'Find slow endpoints', 'Track improvements'],
    },
    errors: {
        title: 'Errors',
        description: 'Investigate failures before they become customer-impacting incidents.',
        icon: CircleAlert,
        action: 'Review errors',
        emptyTitle: 'Error monitoring',
        emptyText: 'Get a focused view of failed requests, error rates, and the endpoints that need attention.',
        steps: ['Filter failed requests', 'Find recurring failures', 'Create an alert rule'],
    },
    alerts: {
        title: 'Alerts',
        description: 'Stay ahead of incidents with proactive notifications.',
        icon: Bell,
        action: 'Create alert',
        emptyTitle: 'No alerts configured',
        emptyText: 'Create an alert rule to get notified when latency or error rates cross a threshold.',
        steps: ['Choose a metric', 'Set a threshold', 'Select a notification channel'],
    },
    'api-keys': {
        title: 'API keys',
        description: 'Manage secure keys used by your connected services.',
        icon: KeyRound,
        action: 'Create API key',
        emptyTitle: 'No keys created yet',
        emptyText: 'API keys authenticate telemetry from your services. Keep them private and rotate them regularly.',
        steps: ['Name your key', 'Choose an environment', 'Add it to your service'],
    },
    docs: {
        title: 'Documentation',
        description: 'Everything you need to connect and operate your workspace.',
        icon: BookOpen,
        action: 'Read quickstart',
        emptyTitle: 'Connect your API in minutes',
        emptyText: 'Use the quickstart guide to configure an API key, send telemetry, and unlock your dashboard.',
        steps: ['Set up your workspace', 'Install the middleware', 'Verify your first event'],
    },
};

export function ProductPage({ type }) {
    const content = pageContent[type] ?? pageContent.services;
    const Icon = content.icon;

    return (
        <div className={styles.pageContainer}>
            <div className={styles.pageHeader}>
                <div>
                    <span className={styles.eyebrow}><Icon /> WORKSPACE</span>
                    <h2>{content.title}</h2>
                    <p>{content.description}</p>
                </div>
                <button className={styles.primaryAction} type="button">
                    <Plus /> {content.action}
                </button>
            </div>
            <Card className={styles.productEmptyCard}>
                <CardHeader>
                    <div className={styles.productIcon}><Icon /></div>
                    <CardTitle>{content.emptyTitle}</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>{content.emptyText}</p>
                    <div className={styles.stepsList}>
                        {content.steps.map((step, index) => (
                            <div className={styles.stepItem} key={step}>
                                <span>{index + 1}</span>
                                <strong>{step}</strong>
                                <ArrowRight />
                            </div>
                        ))}
                    </div>
                    <button className={styles.secondaryAction} type="button">{content.action} <ArrowRight /></button>
                </CardContent>
            </Card>
        </div>
    );
}
