import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Activity, ArrowRight, Eye, EyeOff, Lock, Loader2, User } from 'lucide-react';
import { authApi } from '../api/api';
import { AuthShell } from './AuthShell';
import styles from '../styles/modules/Login.module.scss';

function Login({ onLoginSuccess, onRegister, onOnboard }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const loginMutation = useMutation({
        mutationFn: authApi.login,
        onSuccess: (data) => data.success ? onLoginSuccess() : setError(data.message),
        onError: (requestError) => setError(requestError.response?.data?.message || 'Unable to connect to API Watch. Try again.'),
    });
    const handleSubmit = (event) => {
        event.preventDefault();
        setError('');
        if (!username.trim() || !password) return setError('Enter your username and password to continue.');
        loginMutation.mutate({ username: username.trim(), password });
    };
    return (
        <AuthShell eyebrow="SECURE ACCESS" title="Welcome back." description="Sign in to your monitoring workspace and keep every endpoint in view.">
            <form onSubmit={handleSubmit} className={styles.form} noValidate>
                {error && <div className={styles.errorMessage} role="alert"><strong>AUTHENTICATION ERROR</strong><span>{error}</span></div>}
                <div className={styles.inputGroup}><label htmlFor="username">Username</label><div className={styles.inputContainer}><User aria-hidden="true" /><input id="username" type="text" autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} disabled={loginMutation.isPending} placeholder="your-workspace-username" /></div></div>
                <div className={styles.inputGroup}><label htmlFor="password">Password</label><div className={styles.inputContainer}><Lock aria-hidden="true" /><input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} disabled={loginMutation.isPending} placeholder="Enter your password" /><button className={styles.passwordToggle} type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff /> : <Eye />}</button></div></div>
                <button className={styles.submitButton} type="submit" disabled={loginMutation.isPending}>{loginMutation.isPending ? <><Loader2 className={styles.spinner} /> Signing in...</> : <>Sign in to dashboard <ArrowRight /></>}</button>
            </form>
            <div className={styles.authLinks}>
                <button type="button" onClick={onRegister}>Need workspace access? <span>Registration instructions</span> <ArrowRight /></button>
                <button type="button" onClick={onOnboard}>First-time setup <Activity /></button>
            </div>
        </AuthShell>
    );
}
export default Login;
