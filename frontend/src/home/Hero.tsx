import React from 'react';
import { Link } from 'react-router-dom';
import styles from "./Hero.module.css";
import heroBg from "../assets/HomePage.svg";

const Hero: React.FC = () => {
  return (
    <section
      className={styles.hero}
      style={{ backgroundImage: `url(${heroBg})` }}
    >
      <div className={styles.overlay} />

      <div className={styles.content}>
        <h1 className={styles.title}>
          УПРОСТИТЕ СВОЕ ПУТЕШЕСТВИЕ И ПОЛУЧИТЕ МАКСИМУМ УДОВОЛЬСТВИЯ
        </h1>

        <p className={styles.subtitle}>
          EverRidge объединяет технологии и опыт, чтобы сделать ваши путешествия проще и безопаснее
        </p>

        <Link to="/catalog" className={styles.button}>
          Каталог
        </Link>
      </div>
    </section>
  );
};

export default Hero;