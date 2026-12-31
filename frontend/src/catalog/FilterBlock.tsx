import React, { useMemo } from 'react';
import styles from './FilterBlock.module.css';
import arrowDown from '../assets/arrowdown.svg';

interface FilterBlockProps {
  tours: {country: string}[];
  filters: { region: string; season: string; price: string };
  setFilters: React.Dispatch<React.SetStateAction<{ region: string; season: string; price: string }>>;
}

const FilterBlock: React.FC<FilterBlockProps> = ({ tours, filters, setFilters }) => {
  const [activeDropdown, setActiveDropdown] = React.useState<string | null>(null);
  const uniqueCountries = useMemo(() => {
    const countries = tours.map(tour => tour.country);
    return ['Любой', ...Array.from(new Set(countries)).sort()];
  }, [tours]);

  const toggleDropdown = (name: string) => setActiveDropdown(activeDropdown === name ? null : name);

  const selectOption = (filterId: string, value: string) => {
    setFilters(prev => ({ ...prev, [filterId]: value }));
    setActiveDropdown(null);
  };

  const dropdownData = [
    {
      id: 'region',
      label: 'Регион',
      options: uniqueCountries
    },
    {
      id: 'season',
      label: 'Время года',
      options: ['Любое', 'Зима', 'Лето', 'Весна', 'Осень']
    },
    {
      id: 'price',
      label: 'Цена',
      options: ['Любая', 'до 100 000', '100 000 - 200 000', 'от 200 000']
    },
  ];

  return (
    <div className={styles.filterContainer}>
      {dropdownData.map((item) => (
        <div key={item.id} className={styles.filterGroup}>
          <span className={styles.filterLabel}>{item.label}</span>
          <div className={styles.dropdownWrapper}>
            <div className={styles.dropdownHeader} onClick={() => toggleDropdown(item.id)}>
              {filters[item.id as keyof typeof filters]}
              <img
                src={arrowDown}
                alt=""
                className={activeDropdown === item.id ? styles.arrowUp : ''}
              />
            </div>
            {activeDropdown === item.id && (
              <div className={styles.dropdownList}>
                {item.options.map(opt => (
                  <div
                    key={opt}
                    className={styles.dropdownItem}
                    onClick={() => selectOption(item.id, opt)}
                  >
                    {opt}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}

      <div className={styles.filterGroup}>
        <span className={styles.filterLabelInvisible}>&nbsp;</span>
        <button
          className={styles.resetBtn}
          onClick={() => setFilters({ region: 'Любой', season: 'Любое', price: 'Любая' })}
        >
          Сбросить
        </button>
      </div>
    </div>
  );
};

export default FilterBlock;