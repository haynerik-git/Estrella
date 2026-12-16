'use client';

import { useHouses } from '../context/houses-context';
import { useT, useLocale } from '@/i18n/client';
import { useBrand } from './SiteSettingsProvider';
import HouseCardView from './HouseCardView';

// Tarjeta de villa de la web: el aspecto lo decide la marca (panel Marca > Miniaturas)
const HouseCard = ({ house }) => {
  const t = useT('home');
  const brand = useBrand();
  const locale = useLocale();
  const { setCurrentHouse } = useHouses();
  return <HouseCardView house={house} brand={brand} t={t} locale={locale} onOpen={() => setCurrentHouse(house)} />;
};

export default HouseCard;
