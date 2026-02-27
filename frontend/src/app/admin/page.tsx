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
    price: string | null;
    createdAt: string;
}

export default function AdminDashboard() {
    const [token, setToken] = useState<string | null>(null);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [submissions, setSubmissions] = useState<Submission[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [editPrices, setEditPrices] = useState<Record<string, string>>({});

    const handleLogout = () => {
        localStorage.removeItem('adminToken');
        setToken(null);
        setSubmissions([]);
    };

    const fetchSubmissions = async (authToken: string) => {
        setIsLoading(true);
        try {
            const response = await fetch('http://localhost:5001/api/admin/submissions', {
                headers: { 'Authorization': `Bearer ${authToken}` }
            });

            if (response.ok) {
                const data = await response.json();
                setSubmissions(data);

                // Initialize local edit state
                const prices: Record<string, string> = {};
                data.forEach((s: Submission) => {
                    prices[s.id] = s.price || '';
                });
                setEditPrices(prices);
            } else if (response.status === 401 || response.status === 403) {
                handleLogout(); // Token expired or invalid
            }
        } catch {
            console.error('Failed to fetch submissions');
        }
        setIsLoading(false);
    };

    // Load data exactly once on mount if token exists
    useEffect(() => {
        const storedToken = localStorage.getItem('adminToken');
        if (storedToken) {
            setToken(storedToken);
            fetchSubmissions(storedToken);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch('http://localhost:5001/api/admin/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            if (!res.ok) throw new Error('Invalid credentials');
            const data = await res.json();

            localStorage.setItem('adminToken', data.token);
            setToken(data.token);
            fetchSubmissions(data.token);
        } catch {
            alert('Incorrect credentials');
        }
    };

    const handlePriceChange = (id: string, value: string) => {
        setEditPrices(prev => ({ ...prev, [id]: value }));
    };

    const savePrice = async (id: string) => {
        if (!token) return;
        try {
            const res = await fetch(`http://localhost:5001/api/admin/submissions/${id}/price`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ price: editPrices[id] })
            });

            if (res.ok) {
                alert('Price saved successfully!');
                fetchSubmissions(token);
            }
        } catch {
            alert('Failed to save price');
        }
    };

    if (!token) {
        return (
            <div className={styles.loginContainer}>
                <form className={styles.loginForm} onSubmit={handleLogin}>
                    <h2>SmilexMedia Admin</h2>
                    <input
                        type="text"
                        placeholder="Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                        className={styles.passwordInput}
                        style={{ marginBottom: '1rem' }}
                    />
                    <input
                        type="password"
                        placeholder="Password"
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
                <div>
                    <button type="button" onClick={() => fetchSubmissions(token)} className={styles.refreshBtn} style={{ marginRight: '1rem' }}>
                        {isLoading ? 'Refreshing...' : 'Refresh Data'}
                    </button>
                    <button type="button" onClick={handleLogout} className={styles.refreshBtn} style={{ background: '#333' }}>
                        Logout
                    </button>
                </div>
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
                                    <th>Date</th>
                                    <th>Client</th>
                                    <th>Event Details</th>
                                    <th>Message</th>
                                    <th>Price (₹)</th>
                                    <th>Generate Docs</th>
                                </tr>
                            </thead>
                            <tbody>
                                {submissions.map((sub) => (
                                    <tr key={sub.id}>
                                        <td>{new Date(sub.createdAt).toLocaleDateString()}</td>
                                        <td>
                                            <div className={styles.clientName}>{sub.name}</div>
                                            <div style={{ fontSize: '0.85rem', color: '#888' }}>
                                                <a href={`mailto:${sub.email}`} style={{ color: '#888' }}>{sub.email}</a><br />
                                                {sub.phone}
                                            </div>
                                        </td>
                                        <td>
                                            <div className={styles.eventCell}>
                                                <span className={styles.serviceTag}>{sub.service}</span>
                                                <span style={{ fontSize: '0.85rem' }}>{sub.date}</span>
                                            </div>
                                        </td>
                                        <td className={styles.messageCell}>
                                            <div className={styles.clampedText}>{sub.message}</div>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                                <input
                                                    type="number"
                                                    value={editPrices[sub.id] || ''}
                                                    onChange={(e) => handlePriceChange(sub.id, e.target.value)}
                                                    placeholder="Enter price..."
                                                    style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #444', background: '#222', color: 'white' }}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => savePrice(sub.id)}
                                                    className={styles.actionBtn}
                                                    style={{ background: '#222', fontSize: '0.8rem', padding: '0.4rem' }}
                                                >
                                                    Save Price
                                                </button>
                                            </div>
                                        </td>
                                        <td className={styles.actionsCell}>
                                            <a href={`/admin/editor/${sub.id}`} className={styles.actionBtn}>
                                                Quotation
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
