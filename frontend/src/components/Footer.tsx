import styles from './Footer.module.css';

export default function Footer() {
    return (
        <footer className={styles.footer}>
            <div className={styles.content}>
                <div className={styles.logo}>
                    <span className={styles.logoLight}>SMILE</span>
                    <span className={styles.logoRed}>X</span>
                    <span className={styles.logoDark}>MEDIA</span>
                </div>
                <div className={styles.links}>
                    <a href="/">HOME</a>
                    <a href="#services">SERVICES</a>
                    <a href="#portfolio">PORTFOLIO</a>
                    <a href="#about">ABOUT</a>
                </div>
                <div className={styles.socials}>
                    <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">F</a>
                    <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">I</a>
                    <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">T</a>
                </div>
            </div>
            <div className={styles.bottomBar}>
                <p>&copy; {new Date().getFullYear()} SmilexMedia. All rights reserved.</p>
            </div>
        </footer>
    );
}
