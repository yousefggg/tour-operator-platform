import React from 'react';
import styles from './About.module.css';
import vector1 from '../assets/VectorForBackroud.png';
import vector2 from '../assets/VectorForBackround.png';

const About: React.FC = () => {
  const infoCards = [
    {
      title: "Опыт",
      text: "EverRidge — 25 сертифицированных гидов с 15+ годами опыта. 200+ восхождений на Эльбрус, Альпы и Фудзияму для всех уровней."
    },
    {
      title: "Ценности",
      text: "Безопасность: снаряжение, трекеры, страховка. Экология: Leave No Trace, чистые горы. Индивидуальность: группы до 8 человек."
    },
    {
      title: "Сертификаты",
      text: "FMGA-инструкторы, 98% успеха на Эльбрусе в 2025 Награда Лучший туроператор Кавказа"
    },
    {
      title: "Команда",
      text: "Основатели — мастера спорта по альпинизму: Иван Козлов (Эльбрус-рекордсмен) и Анна Смирнова (Альпы-эксперт). Гиды из России, Европы, Азии — ваш надёжный путь к вершинам"
    }
  ];

  return (
    <section className={styles.about}>
      <img src={vector2} alt="" className={styles.vectorLeft} />
      <img src={vector1} alt="" className={styles.vectorRight} />

      <div className={styles.container}>
        <div className={styles.centerCircle}>
          <h2 className={styles.centerTitle}>
            Почему <br /> выбирают Нас
          </h2>
        </div>

        <div className={styles.grid}>
          {infoCards.map((card, index) => (
            <div key={index} className={styles.card}>
              <h3 className={styles.cardTitle}>{card.title}</h3>
              <p className={styles.cardText}>{card.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default About;