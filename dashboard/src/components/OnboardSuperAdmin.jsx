import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Loader2, Lock, Mail, User } from 'lucide-react';
import { authApi } from '../api/api';
import { AuthShell } from './AuthShell';
import styles from '../styles/modules/Login.module.scss';

export default function OnboardSuperAdmin({ onBackToLogin, onSuccess }) {
    const [form, setForm] = useState({ username: '', email: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const mutation = useMutation({
        mutationFn: authApi.onboardSuperAdmin,
        onSuccess: (data) => {
            if (data.success) { setSuccess('Workspace owner created. Signing you in...'); setTimeout(onSuccess, 500); } else setError(data.message);
        },
        onError: (requestError) => setError(requestError.response?.data?.message || 'Unable to complete first-time setup.'),
    });
    const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
    const submit = (event) => {
        event.preventDefault();
        setError('');
        if (!form.username.trim() || !form.email.trim() || !form.password) return setError('Complete all fields to continue.');
        if (form.password.length < 6) return setError('Password must be at least 6 characters.');
        mutation.mutate({ username: form.username.trim(), email: form.email.trim(), password: form.password });
    };
    return (
        <AuthShell eyebrow="INITIALIZE WORKSPACE" title="Set the first watch." description="Create the first super admin account for this API Watch installation.">
            <form onSubmit={submit} className={styles.form} noValidate>
                {error && <div className={styles.errorMessage} role="alert"><strong>SETUP ERROR</strong><span>{error}</span></div>}
                {success && <div className={styles.successMessage} role="status"><CheckCircle2 /><span>{success}</span></div>}
                <div className={styles.inputGroup}><label htmlFor="onboard-username">Username</label><div className={styles.inputContainer}><User aria-hidden="true" /><input id="onboard-username" value={form.username} onChange={update('username')} autoComplete="username" disabled={mutation.isPending} placeholder="workspace owner" /></div></div>
                <div className={styles.inputGroup}><label htmlFor="onboard-email">Email</label><div className={styles.inputContainer}><Mail aria-hidden="true" /><input id="onboard-email" type="email" value={form.email} onChange={update('email')} autoComplete="email" disabled={mutation.isPending} placeholder="owner@company.com" /></div></div>
                <div className={styles.inputGroup}><label htmlFor="onboard-password">Password</label><div className={styles.inputContainer}><Lock aria-hidden="true" /><input id="onboard-password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={update('password')} autoComplete="new-password" disabled={mutation.isPending} placeholder="At least 6 characters" /><button className={styles.passwordToggle} type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff /> : <Eye />}</button></div></div>
                <button className={styles.submitButton} type="submit" disabled={mutation.isPending}>{mutation.isPending ? <><Loader2 className={styles.spinner} /> Creating owner...</> : 'Create super admin account'}</button>
            </form>
            <button className={styles.backButton} type="button" onClick={onBackToLogin}><ArrowLeft /> Back to sign in</button>
        </AuthShell>
    );
}
