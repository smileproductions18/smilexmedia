'use client';

import { useState, useEffect } from 'react';
import styles from './Admin.module.css';

interface Submission {
    id: string;
    name: string;
    email: string;
    phone: string;
    service: string;
    date: string;
    message: string;
    createdAt: string;
}

export default function AdminDashboard() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [password, setPassword] = useState('');
    const [submissions, setSubmissions] = useState<Submission[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    // Hidden admin password - hardcoded for MVP as requested
    const ADMIN_PASSWORD = 'smilexadmin';

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (password === ADMIN_PASSWORD) {
            setIsAuthenticated(true);
            fetchSubmissions();
        } else {
            alert('Incorrect password');
        }
    };

    const fetchSubmissions = async () => {
        setIsLoading(true);
        try {
            const response = await fetch('/api/admin/submissions');
            if (response.ok) {
                const data = await response.json();
                // Sort newest first
                const sorted = data.sort((a: Submission, b: Submission) =>
                    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                );
                setSubmissions(sorted);
            }
        } catch (error) {
            console.error('Failed to fetch submissions', error);
        }
        setIsLoading(false);
    };

    const createMailtoLink = (submission: Submission, type: 'quotation' | 'invoice') => {
        const subject = encodeURIComponent(`SmilexMedia - ${type === 'quotation' ? 'Service Quotation' : 'Invoice'} for ${submission.service}`);
        const body = encodeURIComponent(`Hi ${submission.name},\n\nThank you for choosing SmilexMedia for your ${submission.service} event on ${submission.date}.\n\nPlease find the attached ${type} for our services.\n\nLet us know if you have any questions!\n\nBest regards,\nSachin J\nSmilexMedia Team\n+91 98765 43210`);

        return `mailto:${submission.email}?subject=${subject}&body=${body}`;
    };

    if (!isAuthenticated) {
        return (
            <div className={styles.loginContainer}>
                <form className={styles.loginForm} onSubmit={handleLogin}>
                    <h2>SmilexMedia Admin</h2>
                    <input
                        type="password"
                        placeholder="Enter Admin Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className={styles.passwordInput}
                    />
                    <button type="submit" className={styles.loginBtn}>LOGIN</button>
                </form>
            </div>
        );
    }

    return (
        <div className={styles.adminDashboard}>
            <header className={styles.header}>
                <div className={styles.logo}>
                    <span className={styles.logoLight}>SMILE</span>
                    <span className={styles.logoRed}>X</span>
                    <span className={styles.logoDark}>MEDIA</span>
                    <span className={styles.adminBadge}>ADMIN</span>
                </div>
                <button onClick={fetchSubmissions} className={styles.refreshBtn}>
                    {isLoading ? 'Refreshing...' : 'Refresh Data'}
                </button>
            </header>

            <main className={styles.main}>
                <h1 className={styles.pageTitle}>Booking Requests</h1>

                {submissions.length === 0 && !isLoading ? (
                    <p className={styles.emptyState}>No booking requests found.</p>
                ) : (
                    <div className={styles.tableContainer}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Date Requested</th>
                                    <th>Client Name</th>
                                    <th>Contact Info</th>
                                    <th>Event Details</th>
                                    <th>Message</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {submissions.map((sub) => (
                                    <tr key={sub.id}>
                                        <td>
                                            {new Date(sub.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className={styles.clientName}>{sub.name}</td>
                                        <td>
                                            <div className={styles.contactCell}>
                                                <a href={`mailto:${sub.email}`}>{sub.email}</a>
                                                <span>{sub.phone}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <div className={styles.eventCell}>
                                                <span className={styles.serviceTag}>{sub.service}</span>
                                                <span>Date: {sub.date}</span>
                                            </div>
                                        </td>
                                        <td className={styles.messageCell}>
                                            <div className={styles.clampedText}>{sub.message}</div>
                                        </td>
                                        <td className={styles.actionsCell}>
                                            <a
                                                href={`/admin/editor/${sub.id}`}
                                                className={styles.actionBtn}
                                            >
                                                Draft Quotation
                                            </a>
                                            <a
                                                href={`/admin/editor/${sub.id}`}
                                                className={`${styles.actionBtn} ${styles.invoiceBtn}`}
                                            >
                                                Draft Invoice
                                            </a>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>
        </div>
    );
}
