import Hero from './Hero';
import About from './About';
import Catalog from './Catalog';
import { useTours } from '../ui';
import Atlas from './Atlas';
export default function Home() {
  const { data, error, retry } = useTours();
  return (
    <>
      <Hero tours={data || []} />
      <Catalog data={data} error={error} retry={retry} />
      <Atlas tours={data || []} />
      <About />
    </>
  );
}
