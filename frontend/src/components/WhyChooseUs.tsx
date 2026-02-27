import { CheckCircle2 } from 'lucide-react';
import styles from './WhyChooseUs.module.css';

const stats = [
    '5+ Years Experience',
    '100+ Events Managed',
    '20+ Vendor Network',
    'High-End Equipment',
    'Advanced Gear',
    '97%+ Satisfied Clients',
    'Smooth On-Time',
    'Dedicated Support Teams'
];

export default function WhyChooseUs() {
    return (
        <section className={styles.whyChooseUs}>
            <h2 className={styles.sectionTitle}>WHY CHOOSE US</h2>
            <div className={styles.divider}></div>

            <div className={styles.grid}>
                {stats.map((stat, index) => (
                    <div className={styles.statItem} key={index}>
                        <CheckCircle2 className={styles.icon} size={20} />
                        <span className={styles.text}>{stat}</span>
                    </div>
                ))}
            </div>
        </section>
    );
}
