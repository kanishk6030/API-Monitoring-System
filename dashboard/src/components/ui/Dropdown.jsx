import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../lib/utils';
import styles from '../../styles/modules/ui/Dropdown.module.scss';

export function Dropdown({ label, children, className }) {
    const [open, setOpen] = useState(false);
    return (
        <div className={cn(styles.root, className)}>
            <button className={styles.trigger} type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open}>
                {label}<ChevronDown className={open ? styles.rotated : ''} />
            </button>
            {open && <div className={styles.menu} role="menu">{children}</div>}
        </div>
    );
}
