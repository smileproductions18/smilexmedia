'use client';

import { useState } from 'react';
import { Mail, Phone, MapPin } from 'lucide-react';
import Select from 'react-select';
import styles from './AboutContact.module.css';

const EVENT_OPTIONS = [
    { value: 'college events', label: 'College Events' },
    { value: 'college concerts', label: 'College Concerts' },
    { value: 'weddings', label: 'Weddings' },
    { value: 'maternity shoots', label: 'Maternity Shoots' },
    { value: 'tech summits', label: 'Tech Summits' },
    { value: 'pre-wedding shoots', label: 'Pre-Wedding Shoots' },
    { value: 'instant reel', label: 'Instant Reel' },
    { value: 'govt projects', label: 'Govt Projects' },
    { value: 'artist', label: 'Artist' },
    { value: 'bands', label: 'Bands' },
];

export default function AboutContact() {
    const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
    const [selectedEvent, setSelectedEvent] = useState<{ value: string; label: string } | null>(null);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!selectedEvent) {
            alert('Please select an event type.');
            return;
        }

        setFormStatus('submitting');
        const form = e.currentTarget;
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        data.service = selectedEvent.value;

        try {
            // Updated to hit Express Backend Instead of Next.js Route
            const response = await fetch('http://localhost:5001/api/submissions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            if (response.ok) {
                setFormStatus('success');
                form.reset();
                setSelectedEvent(null);
            } else {
                setFormStatus('error');
            }
        } catch (error) {
            setFormStatus('error');
        }
    };

    return (
        <section id="about" className={styles.aboutContactSection}>
            <div className={styles.container}>

                <div className={styles.aboutCol}>
                    <h2 className={styles.title}>
                        ABOUT <span className={styles.highlight}>SMILE<span className={styles.redX}>X</span>MEDIA</span>
                    </h2>
                    <p className={styles.desc}>
                        SmilexMedia is a Bangalore-based event production company specializing in weddings,
                        concerts, and corporate/government events. We bring your vision to life with
                        cutting-edge technology and a passionate team of creators.
                    </p>
                    <ul className={styles.bullets}>
                        <li>Founded by Sachin J</li>
                        <li>Based in Bangalore, India</li>
                        <li>Premium Quality Equipment</li>
                    </ul>

                    <div className={styles.contactInfo}>
                        <div className={styles.infoItem}>
                            <Phone className={styles.icon} size={20} />
                            <span>+91 98765 43210</span>
                        </div>
                        <div className={styles.infoItem}>
                            <Mail className={styles.icon} size={20} />
                            <span>booking@smilexmedia.com</span>
                        </div>
                        <div className={styles.infoItem}>
                            <MapPin className={styles.icon} size={20} />
                            <span>Bangalore, Karnataka</span>
                        </div>
                    </div>
                </div>

                <div id="contact" className={styles.formCol}>
                    <h2 className={styles.formTitle}>BOOK YOUR EVENT</h2>
                    <form className={styles.form} onSubmit={handleSubmit}>
                        <div className={styles.inputGroup}>
                            <input type="text" name="name" placeholder="Full Name" required />
                        </div>
                        <div className={styles.inputGroup}>
                            <input type="email" name="email" placeholder="Email Address" required />
                        </div>
                        <div className={styles.inputGroup}>
                            <input type="tel" name="phone" placeholder="Contact Number" required />
                        </div>
                        <div className={styles.inputGroup}>
                            <Select
                                options={EVENT_OPTIONS}
                                value={selectedEvent}
                                onChange={(option) => setSelectedEvent(option)}
                                placeholder="Search Event Type..."
                                isSearchable
                                classNames={{
                                    control: () => styles.selectControl,
                                    menu: () => styles.selectMenu
                                }}
                                required
                            />
                        </div>
                        <div className={styles.inputGroup}>
                            <input type="date" name="date" required className={styles.dateInput} />
                        </div>
                        <div className={styles.inputGroup}>
                            <textarea name="message" rows={4} placeholder="Event Description..." required></textarea>
                        </div>

                        <button
                            type="submit"
                            className={styles.submitBtn}
                            disabled={formStatus === 'submitting'}
                        >
                            {formStatus === 'submitting' ? 'SENDING...' : 'SEND BOOKING REQUEST'}
                        </button>

                        {formStatus === 'success' && (
                            <p className={styles.successMsg}>Thank you! We will contact you soon.</p>
                        )}
                        {formStatus === 'error' && (
                            <p className={styles.errorMsg}>Oops! There was a problem submitting your form.</p>
                        )}
                    </form>
                </div>

            </div>
        </section>
    );
}
