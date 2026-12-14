import { cn } from '../../lib/utils';
import styles from '../../styles/modules/ui/Table.module.scss';

export function Table({ className, children, ...props }) {
    return <div className={cn(styles.wrapper, className)} {...props}><table>{children}</table></div>;
}

export const TableHeader = ({ children, ...props }) => <thead {...props}>{children}</thead>;
export const TableBody = ({ children, ...props }) => <tbody {...props}>{children}</tbody>;
export const TableRow = ({ className, children, ...props }) => <tr className={className} {...props}>{children}</tr>;
export const TableHead = ({ children, ...props }) => <th {...props}>{children}</th>;
export const TableCell = ({ children, ...props }) => <td {...props}>{children}</td>;
