import { Card, CardContent } from './Card';
import styles from '../../styles/modules/ui/MetricCard.module.scss';

export function MetricCard({ label, value, detail, icon: Icon, tone = 'yellow' }) {
    return (
        <Card className={styles.card}>
            <CardContent>
                <div className={styles.header}><span>{label}</span>{Icon && <span className={styles.icon}><Icon /></span>}</div>
                <strong className={styles.value}>{value}</strong>
                {detail && <small>{detail}</small>}
            </CardContent>
        </Card>
    );
}
