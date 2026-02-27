'use client';

import { useState } from 'react';
import { Mail, Phone, MapPin } from 'lucide-react';
import styles from './AboutContact.module.css';

export default function AboutContact() {
    const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setFormStatus('submitting');

        const form = e.currentTarget;
        const data = new FormData(form);

        try {
            // Local API endpoint
            const response = await fetch('/api/contact', {
                method: 'POST',
                body: data,
                headers: {
                    'Accept': 'application/json'
                }
            });

            if (response.ok) {
                setFormStatus('success');
                form.reset();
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
                            <input type="tel" name="phone" placeholder="Phone Number" required />
                        </div>
                        <div className={styles.inputGroup}>
                            <select name="service" required className={styles.select}>
                                <option value="">Select a Service</option>
                                <option value="wedding">Wedding Cinematics</option>
                                <option value="concert">College Concert</option>
                                <option value="maternity">Maternity/Pre-Wedding</option>
                                <option value="reels">Reels Production</option>
                                <option value="sound_led">Sound & LED Setup</option>
                                <option value="government">Government Project</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                        <div className={styles.inputGroup}>
                            <input type="date" name="date" required className={styles.dateInput} />
                        </div>
                        <div className={styles.inputGroup}>
                            <textarea name="message" rows={4} placeholder="Tell us about your event..." required></textarea>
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
