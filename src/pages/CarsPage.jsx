import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useCars } from '../context/CarContext';
import useDebounce from '../hooks/useDebounce';
import CarCard from '../components/CarCard';
import FilterBar from '../components/FilterBar';
import Pagination from '../components/Pagination';
import QuickViewModal from '../components/QuickViewModal';

const pageSize = 9;
const initialFilters = { search: '', brand: 'all', fuel: 'all', transmission: 'all', price: 'all', sort: 'featured' };

export default function CarsPage() {
  const { cars, loading, error, reloadCars, garage, comparison, toggleGarage, toggleComparison } = useCars();
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState(() => ({
    ...initialFilters,
    brand: searchParams.get('brand') || 'all',
    fuel: searchParams.get('fuel') || 'all',
    sort: searchParams.get('sort') || 'featured'
  }));
  const [page, setPage] = useState(1);
  const [quickView, setQuickView] = useState(null);
  const debouncedSearch = useDebounce(filters.search, 300);
  const brands = useMemo(() => [...new Set(cars.map((car) => car.brand))].sort(), [cars]);

  const filteredCars = useMemo(() => {
    const term = debouncedSearch.trim().toLowerCase();
    let result = cars.filter((car) => {
      const price = car.variants?.[0]?.priceCr ?? 0;
      const matchesSearch = !term || `${car.name} ${car.brand}`.toLowerCase().includes(term);
      const matchesBrand = filters.brand === 'all' || car.brand === filters.brand;
      const matchesFuel = filters.fuel === 'all' || car.specs?.fuelType?.toLowerCase().includes(filters.fuel.toLowerCase());
      const transmission = car.specs?.transmission?.toLowerCase() || '';
      const matchesTransmission = filters.transmission === 'all'
        || (filters.transmission === 'automatic' ? /auto|dct|pdk|s-tronic|dual.clutch/.test(transmission) : /manual/.test(transmission));
      const matchesPrice = filters.price === 'all'
        || (filters.price === 'under-1' && price < 1)
        || (filters.price === '1-3' && price >= 1 && price <= 3)
        || (filters.price === '3-5' && price > 3 && price <= 5)
        || (filters.price === 'over-5' && price > 5);
      return matchesSearch && matchesBrand && matchesFuel && matchesTransmission && matchesPrice;
    });
    if (filters.sort === 'price-low') result = [...result].sort((a, b) => (a.variants?.[0]?.priceCr ?? 0) - (b.variants?.[0]?.priceCr ?? 0));
    if (filters.sort === 'price-high') result = [...result].sort((a, b) => (b.variants?.[0]?.priceCr ?? 0) - (a.variants?.[0]?.priceCr ?? 0));
    if (filters.sort === 'newest') result = [...result].sort((a, b) => (b.year || 0) - (a.year || 0) || Number(Boolean(b.isCustom)) - Number(Boolean(a.isCustom)) || b.id.localeCompare(a.id));
    return result;
  }, [cars, debouncedSearch, filters]);

  const pageCount = Math.ceil(filteredCars.length / pageSize);
  const visibleCars = filteredCars.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => setPage(1), [debouncedSearch, filters.brand, filters.fuel, filters.transmission, filters.price, filters.sort]);

  const updateFilter = useCallback((key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
  }, []);

  const resetFilters = useCallback(() => setFilters(initialFilters), []);
  const setGarageSaved = useCallback((id) => toggleGarage(id), [toggleGarage]);
  const setComparison = useCallback((id) => toggleComparison(id), [toggleComparison]);

  return (
    <main id="mainContent" className="cars-page av-cars-page">
      <section className="cars-hero">
        <p className="eyebrow">AUTOVERSE COLLECTION</p>
        <h1>Find your <span>next drive.</span></h1>
        <p>Discover {cars.length} remarkable cars from the world's most iconic automotive brands.</p>
      </section>
      <section className="cars-section av-cars-section">
        <FilterBar filters={filters} onChange={updateFilter} brands={brands} onReset={resetFilters} />
        <div className="av-results-heading" aria-live="polite">
          <p><strong>{filteredCars.length}</strong> {filteredCars.length === 1 ? 'car' : 'cars'} to explore</p>
          <span>Page {page} of {Math.max(pageCount, 1)}</span>
        </div>
        {loading ? (
          <div className="cars-grid" aria-label="Loading vehicles">{Array.from({ length: 6 }, (_, index) => <div className="av-skeleton-card" key={index}><div /><span /></div>)}</div>
        ) : error ? (
          <div className="av-state-card" role="alert"><h2>We couldn't load the collection.</h2><p>{error}</p><button className="btn" type="button" onClick={reloadCars}>Retry</button></div>
        ) : visibleCars.length ? (
          <div className="cars-grid">
            {visibleCars.map((car) => (
              <CarCard
                key={car.id}
                car={car}
                saved={garage.includes(car.id)}
                compared={comparison.includes(car.id)}
                onToggleGarage={setGarageSaved}
                onToggleCompare={setComparison}
                onQuickView={setQuickView}
              />
            ))}
          </div>
        ) : (
          <div className="av-state-card"><h2>No cars match those filters.</h2><p>Try a different search or clear the selected filters.</p><button type="button" className="btn" onClick={resetFilters}>Clear filters</button></div>
        )}
        <Pagination page={page} pageCount={pageCount} onChange={setPage} />
      </section>
      {quickView && <QuickViewModal car={quickView} cars={cars} onClose={() => setQuickView(null)} />}
    </main>
  );
}
