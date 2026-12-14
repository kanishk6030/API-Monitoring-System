import { useEffect } from 'react';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils';
import styles from '../../styles/modules/ui/Modal.module.scss';

export function Modal({ open, title, children, onClose, className }) {
    useEffect(() => {
        if (!open) return undefined;
        const onKeyDown = (event) => event.key === 'Escape' && onClose?.();
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div className={styles.backdrop} role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose?.()}>
            <section className={cn(styles.modal, className)} role="dialog" aria-modal="true" aria-labelledby="modal-title">
                <header className={styles.header}>
                    <h2 id="modal-title">{title}</h2>
                    <button className={styles.close} type="button" onClick={onClose} aria-label="Close dialog"><X /></button>
                </header>
                <div className={styles.content}>{children}</div>
            </section>
        </div>
    );
}
