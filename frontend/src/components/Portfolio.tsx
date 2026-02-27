import styles from './Portfolio.module.css';

export default function Portfolio() {
    return (
        <section id="portfolio" className={styles.portfolioSection}>
            <h2 className={styles.sectionTitle}>PORTFOLIO</h2>
            <div className={styles.divider}></div>

            <div className={styles.grid}>
                <div className={`${styles.card} ${styles.largeCard}`}>
                    <div className={styles.cardBg} style={{ backgroundImage: `url('https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=2938&auto=format&fit=crop')` }}></div>
                    <div className={styles.overlay}></div>
                    <div className={styles.content}>
                        <h3>WEDDING CINEMATICS</h3>
                        <p>Capturing the magic of your special day.</p>
                    </div>
                </div>

                <div className={`${styles.card} ${styles.mediumCard}`}>
                    <div className={styles.cardBg} style={{ backgroundImage: `url('https://images.unsplash.com/photo-1540039155732-d674d40af310?q=80&w=2932&auto=format&fit=crop')` }}></div>
                    <div className={styles.overlay}></div>
                    <div className={styles.content}>
                        <h3>COLLEGE CONCERTS</h3>
                        <p>High energy vibes and crowd control.</p>
                    </div>
                </div>

                <div className={styles.smallGrid}>
                    <div className={`${styles.card} ${styles.smallCard}`}>
                        <div className={styles.cardBg} style={{ backgroundImage: `url('https://images.unsplash.com/photo-1470229722913-7c090be5bc3a?q=80&w=2754&auto=format&fit=crop')` }}></div>
                        <div className={styles.overlay}></div>
                    </div>
                    <div className={`${styles.card} ${styles.smallCard}`}>
                        <div className={styles.cardBg} style={{ backgroundImage: `url('https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?q=80&w=2940&auto=format&fit=crop')` }}></div>
                        <div className={styles.overlay}></div>
                    </div>
                </div>
            </div>

            <div className={styles.buttonWrapper}>
                <button className={styles.viewAllBtn}>VIEW FULL PORTFOLIO</button>
            </div>
        </section>
    );
}
