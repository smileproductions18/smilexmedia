'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from './Navbar.module.css';

export default function Navbar() {
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <nav className={`${styles.navbar} ${scrolled ? styles.scrolled : ''}`}>
            <div className={styles.logo}>
                <span className={styles.logoLight}>SMILE</span>
                <span className={styles.logoRed}>X</span>
                <span className={styles.logoDark}>MEDIA</span>
            </div>
            <div className={styles.navLinks}>
                <Link href="/">HOME</Link>
                <Link href="#services">SERVICES</Link>
                <Link href="#portfolio">PORTFOLIO</Link>
                <Link href="#about">ABOUT</Link>
                <Link href="#contact" className={styles.contactBtn}>CONTACT</Link>
            </div>
        </nav>
    );
}
