'use client';

import { motion } from 'framer-motion';
import { Camera } from 'lucide-react';
import styles from './Hero.module.css';

export default function Hero() {
    const scrollToContact = () => {
        document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <section className={styles.hero}>
            <div className={styles.overlay}></div>
            <div className={styles.content}>
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className={styles.textContainer}
                >
                    <motion.h2
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3, duration: 0.8 }}
                        className={styles.subtitle}
                    >
                        <span className={styles.logoLight}>SMILE</span>
                        <span className={styles.logoRed}>X</span>
                        <span className={styles.logoDark}>MEDIA</span>
                    </motion.h2>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5, duration: 0.8 }}
                        className={styles.title}
                    >
                        CAPTURING MOMENTS.<br />
                        CREATING MEMORIES.
                    </motion.h1>

                    <motion.button
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.8, duration: 0.5 }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className={styles.ctaButton}
                        onClick={scrollToContact}
                    >
                        <Camera className={styles.btnIcon} size={20} />
                        BOOK YOUR EVENT NOW
                    </motion.button>
                </motion.div>
            </div>
        </section>
    );
}
