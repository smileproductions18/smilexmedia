'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import styles from './Editor.module.css';

interface LineItem {
    description: string;
    quantity: number;
    rate: number;
}

export default function EditorPage() {
    const { id } = useParams();
    const router = useRouter();

    const [clientInfo, setClientInfo] = useState({ name: '', email: '', phone: '', eventDate: '' });
    const [lineItems, setLineItems] = useState<LineItem[]>([{ description: '', quantity: 1, rate: 0 }]);
    const [notes, setNotes] = useState('');
    const [taxRate, setTaxRate] = useState(18); // Default 18% GST for India
    const [isLoading, setIsLoading] = useState(true);
    const [isGenerating, setIsGenerating] = useState(false);

    useEffect(() => {
        // Fetch original submission to pre-fill
        const fetchSubmission = async () => {
            const token = localStorage.getItem('adminToken');
            if (!token) {
                router.push('/admin');
                return;
            }

            try {
                const response = await fetch('http://localhost:5001/api/admin/submissions', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (response.ok) {
                    const subs = await response.json();
                    const current = subs.find((s: any) => s.id === id);
                    if (current) {
                        setClientInfo({
                            name: current.name,
                            email: current.email,
                            phone: current.phone,
                            eventDate: current.date
                        });
                        setLineItems([{ description: `SmilexMedia Services for ${current.service}`, quantity: 1, rate: Number(current.price) || 0 }]);
                    }
                }
            } catch (err) {
                console.error('Failed to fetch submission data', err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchSubmission();
    }, [id, router]);

    const addLineItem = () => {
        setLineItems([...lineItems, { description: '', quantity: 1, rate: 0 }]);
    };

    const updateLineItem = (index: number, field: keyof LineItem, value: any) => {
        const newItems = [...lineItems];
        newItems[index] = { ...newItems[index], [field]: value };
        setLineItems(newItems);
    };

    const removeLineItem = (index: number) => {
        const newItems = lineItems.filter((_, i) => i !== index);
        setLineItems(newItems);
    };

    const subtotal = lineItems.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
    const taxAmount = (subtotal * taxRate) / 100;
    const total = subtotal + taxAmount;

    const handleGenerate = async (action: 'download' | 'email') => {
        const token = localStorage.getItem('adminToken');
        if (!token) {
            alert('Authentication Error. Please log in again.');
            return;
        }

        setIsGenerating(true);
        try {
            const payload = {
                type: 'Quotation',
                client: clientInfo,
                items: lineItems,
                notes,
                taxRate,
                subtotal,
                taxAmount,
                total,
                action // 'download' or 'email'
            };

            const response = await fetch('http://localhost:5001/api/admin/quotations', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || 'Quotation Generation failed');
            }

            if (action === 'download') {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `SmilexMedia_Quotation_${clientInfo.name.replace(/\s+/g, '_')}.pdf`;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                a.remove();
            } else {
                alert('Quotation emailed successfully to ' + clientInfo.email + '!');
            }
        } catch (err: any) {
            alert(`Failed: ${err.message}`);
            console.error(err);
        } finally {
            setIsGenerating(false);
        }
    };

    if (isLoading) return <div className={styles.loading}>Loading client data...</div>;

    return (
        <div className={styles.editorPage}>
            <header className={styles.header}>
                <div className={styles.headerLeft}>
                    <button className={styles.backBtn} onClick={() => router.push('/admin')}>&larr; Back</button>
                    <h2>Quotation Editor</h2>
                </div>
            </header>

            <main className={styles.main}>
                <div className={styles.formSection}>
                    <h3>Client Information</h3>
                    <div className={styles.grid}>
                        <input
                            placeholder="Client Name"
                            value={clientInfo.name}
                            className={styles.inputField}
                            onChange={e => setClientInfo({ ...clientInfo, name: e.target.value })}
                        />
                        <input
                            placeholder="Email"
                            value={clientInfo.email}
                            className={styles.inputField}
                            onChange={e => setClientInfo({ ...clientInfo, email: e.target.value })}
                        />
                        <input
                            placeholder="Phone"
                            value={clientInfo.phone}
                            className={styles.inputField}
                            onChange={e => setClientInfo({ ...clientInfo, phone: e.target.value })}
                        />
                        <input
                            placeholder="Event Date"
                            value={clientInfo.eventDate}
                            className={styles.inputField}
                            onChange={e => setClientInfo({ ...clientInfo, eventDate: e.target.value })}
                        />
                    </div>
                </div>

                <div className={styles.formSection}>
                    <h3>Line Items</h3>
                    <table className={styles.itemsTable}>
                        <thead>
                            <tr>
                                <th>Description</th>
                                <th>Qty</th>
                                <th>Rate (₹)</th>
                                <th>Amount</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {lineItems.map((item, idx) => (
                                <tr key={idx}>
                                    <td>
                                        <input
                                            value={item.description}
                                            className={styles.inputField}
                                            onChange={e => updateLineItem(idx, 'description', e.target.value)}
                                        />
                                    </td>
                                    <td>
                                        <input
                                            type="number"
                                            value={item.quantity}
                                            onChange={e => updateLineItem(idx, 'quantity', Number(e.target.value))}
                                            className={`${styles.inputField} ${styles.numInput}`}
                                        />
                                    </td>
                                    <td>
                                        <input
                                            type="number"
                                            value={item.rate}
                                            onChange={e => updateLineItem(idx, 'rate', Number(e.target.value))}
                                            className={`${styles.inputField} ${styles.numInput}`}
                                        />
                                    </td>
                                    <td className={styles.amountCol}>₹{(item.quantity * item.rate).toFixed(2)}</td>
                                    <td>
                                        <button className={styles.removeBtn} onClick={() => removeLineItem(idx)}>X</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <button className={styles.addBtn} onClick={addLineItem}>+ Add Item</button>
                </div>

                <div className={styles.bottomSection}>
                    <div className={styles.notesBlock}>
                        <h3>Notes / Terms</h3>
                        <textarea
                            rows={4}
                            value={notes}
                            className={styles.textareaField}
                            onChange={e => setNotes(e.target.value)}
                            placeholder="Add payment terms or notes here..."
                        />
                    </div>
                    <div className={styles.totalsBlock}>
                        <div className={styles.totalRow}>
                            <span>Subtotal:</span>
                            <span>₹{subtotal.toFixed(2)}</span>
                        </div>
                        <div className={styles.totalRow}>
                            <span>Tax Rate (%):</span>
                            <input
                                type="number"
                                value={taxRate}
                                onChange={e => setTaxRate(Number(e.target.value))}
                                className={`${styles.inputField} ${styles.taxInput}`}
                            />
                        </div>
                        <div className={styles.totalRow}>
                            <span>Tax Amount:</span>
                            <span>₹{taxAmount.toFixed(2)}</span>
                        </div>
                        <div className={`${styles.totalRow} ${styles.grandTotal}`}>
                            <span>Total:</span>
                            <span>₹{total.toFixed(2)}</span>
                        </div>
                    </div>
                </div>

                <div className={styles.actions}>
                    <button
                        className={styles.downloadBtn}
                        onClick={() => handleGenerate('download')}
                        disabled={isGenerating}
                        style={{ marginRight: '1rem' }}
                    >
                        {isGenerating ? 'Generating...' : `Download Quotation PDF`}
                    </button>
                    <button
                        className={styles.downloadBtn}
                        onClick={() => handleGenerate('email')}
                        disabled={isGenerating}
                        style={{ background: '#d91c1c' }}
                    >
                        {isGenerating ? 'Sending...' : `Email Quotation directly to Client`}
                    </button>
                </div>
            </main>
        </div>
    );
}
