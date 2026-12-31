import styles from "./Home.module.css";

import Hero from "./Hero";
import About from "./About";
import Catalog from "./Catalog";

const Home = () => {
  return (
    <div className={styles.home}>
      <Hero />
      <About />
      <Catalog />
    </div>
  );
};

export default Home;