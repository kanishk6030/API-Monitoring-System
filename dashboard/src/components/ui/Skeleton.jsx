import { cn } from '../../lib/utils';
import styles from '../../styles/modules/ui/Skeleton.module.scss';

export function Skeleton({ className, ...props }) {
    return <span className={cn(styles.skeleton, className)} aria-hidden="true" {...props} />;
}
