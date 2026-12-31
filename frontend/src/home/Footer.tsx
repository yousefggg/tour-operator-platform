import styles from "./Footer.module.css";

const Footer = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        © 2026 EAR Туры по горам. Все права защищены.
      </div>
    </footer>
  );
};

export default Footer;