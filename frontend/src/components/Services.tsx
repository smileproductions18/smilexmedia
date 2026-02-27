'use client';

import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import styles from './Services.module.css';

const servicesList = [
    {
        title: 'WEDDING CINEMATICS',
        subtitle: 'Capturing your special moments beautifully.',
        image: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=2938&auto=format&fit=crop'
    },
    {
        title: 'COLLEGE CONCERTS',
        subtitle: 'High energy coverage of live events.',
        image: 'https://images.unsplash.com/photo-1540039155732-d674d40af310?q=80&w=2932&auto=format&fit=crop'
    },
    {
        title: 'MATERNITY & PRE-WEDDING',
        subtitle: 'Creating memories before the big day.',
        image: 'https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=2940&auto=format&fit=crop'
    },
    {
        title: 'REELS PRODUCTION',
        subtitle: 'Engaging short-form content for social media.',
        image: 'https://images.unsplash.com/photo-1616423640778-28d1b53229bd?q=80&w=2864&auto=format&fit=crop'
    },
    {
        title: 'SOUND & LED SETUP',
        subtitle: 'Top tier audio-visual arrangements.',
        image: 'https://images.unsplash.com/photo-1470229722913-7c090be5bc3a?q=80&w=2754&auto=format&fit=crop'
    },
    {
        title: 'GOVERNMENT PROJECTS',
        subtitle: 'Professional coverage for official events.',
        image: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?q=80&w=2912&auto=format&fit=crop'
    }
];

export default function Services() {
    const [emblaRef] = useEmblaCarousel({ loop: true, align: 'start' }, [Autoplay({ delay: 3000, stopOnInteraction: false })]);

    return (
        <section id="services" className={styles.servicesSection}>
            <h2 className={styles.sectionTitle}>SERVICES</h2>
            <div className={styles.divider}></div>

            <div className={styles.embla} ref={emblaRef}>
                <div className={styles.emblaContainer}>
                    {servicesList.map((service, index) => (
                        <div className={styles.emblaSlide} key={index}>
                            <div className={styles.card}>
                                <div
                                    className={styles.cardBg}
                                    style={{ backgroundImage: `url(${service.image})` }}
                                ></div>
                                <div className={styles.cardOverlay}></div>
                                <div className={styles.cardContent}>
                                    <h3>{service.title}</h3>
                                    <p>{service.subtitle}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className={styles.buttonWrapper}>
                <button className={styles.viewAllBtn}>VIEW ALL SERVICES</button>
            </div>
        </section>
    );
}
