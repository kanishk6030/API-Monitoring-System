import { ArrowLeft, CheckCircle2, ShieldCheck, UserPlus } from 'lucide-react';
import { AuthShell } from './AuthShell';
import styles from '../styles/modules/Login.module.scss';

function Register({ onBackToLogin }) {
    return (
        <AuthShell eyebrow="ACCESS REQUEST" title="Join the watch." description="API Watch accounts are provisioned by a super admin to keep workspace access controlled.">
            <div className={styles.registrationBanner}><ShieldCheck /><div><strong>Controlled workspace access</strong><p>There is no public self-registration endpoint. Your super admin creates your account and assigns your role.</p></div></div>
            <div className={styles.registrationRoles}>
                <div className={styles.registrationRole}><UserPlus /><div><strong>Client admin</strong><p>Manage client users and API keys.</p></div></div>
                <div className={styles.registrationRole}><CheckCircle2 /><div><strong>Client viewer</strong><p>View analytics and monitor API health.</p></div></div>
            </div>
            <ol className={styles.registrationSteps}>
                <li><span>01</span><div><strong>Ask your super admin for access</strong><p>Share your name, email, and preferred role.</p></div></li>
                <li><span>02</span><div><strong>Wait for your workspace invite</strong><p>Your admin will create the account securely.</p></div></li>
                <li><span>03</span><div><strong>Sign in with your credentials</strong><p>Use the username and password provided by your admin.</p></div></li>
            </ol>
            <button className={styles.backButton} type="button" onClick={onBackToLogin}><ArrowLeft /> Back to sign in</button>
        </AuthShell>
    );
}
export default Register;
