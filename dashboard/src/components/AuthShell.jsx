import { Activity, BarChart3, Braces, Radar, ShieldCheck, Terminal } from 'lucide-react';
import styles from '../styles/modules/Login.module.scss';

export function AuthShell({ eyebrow, title, description, children, footer }) {
    return (
        <main className={styles.authPage}>
            <section className={styles.brandPanel} aria-label="API Watch introduction">
                <div className={styles.brandGrid} aria-hidden="true" />
                <div className={styles.shape + ' ' + styles.shapeOne} aria-hidden="true"><Braces /></div>
                <div className={styles.shape + ' ' + styles.shapeTwo} aria-hidden="true"><Radar /></div>
                <div className={styles.shape + ' ' + styles.shapeThree} aria-hidden="true"><Terminal /></div>
                <div className={styles.brandContent}>
                    <div className={styles.brandMark}><Activity /></div>
                    <p className={styles.brandName}>API WATCH</p>
                    <p className={styles.brandEyebrow}>DEVELOPER OBSERVABILITY / 01</p>
                    <h1>Monitor Everything.<br /><span>Miss Nothing.</span></h1>
                    <p className={styles.brandDescription}>A sharp, real-time command center for understanding every request, response, and failure across your API surface.</p>
                    <div className={styles.brandSignal}><ShieldCheck /><span>LIVE TELEMETRY / SECURE SESSION</span></div>
                </div>
                <div className={styles.brandFooter}><span>API WATCH</span><span>BUILT FOR ENGINEERS</span></div>
            </section>
            <section className={styles.formPanel}>
                <div className={styles.authCard}>
                    <div className={styles.cardHeader}>
                        <div className={styles.cardIcon}><BarChart3 /></div>
                        <p className={styles.cardEyebrow}>{eyebrow}</p>
                        <h2>{title}</h2>
                        <p className={styles.cardDescription}>{description}</p>
                    </div>
                    {children}
                    {footer && <div className={styles.authFooter}>{footer}</div>}
                </div>
            </section>
        </main>
    );
}
