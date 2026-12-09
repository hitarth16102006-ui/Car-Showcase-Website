export function SearchBar({ value, onChange }) {
  return (
    <label className="av-search">
      <span aria-hidden="true">⌕</span>
      <span className="sr-only">Search by car or brand</span>
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search cars or brands"
      />
    </label>
  );
}

function SelectFilter({ label, value, onChange, children }) {
  return (
    <label className="av-select-filter">
      <span className="sr-only">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {children}
      </select>
    </label>
  );
}

export default function FilterBar({ filters, onChange, brands, onReset }) {
  return (
    <div className="av-filter-bar">
      <SearchBar value={filters.search} onChange={(search) => onChange('search', search)} />
      <SelectFilter label="Filter by brand" value={filters.brand} onChange={(value) => onChange('brand', value)}>
        <option value="all">All brands</option>
        {brands.map((brand) => <option key={brand} value={brand}>{brand}</option>)}
      </SelectFilter>
      <SelectFilter label="Filter by fuel type" value={filters.fuel} onChange={(value) => onChange('fuel', value)}>
        <option value="all">All fuel types</option>
        {['Petrol', 'Diesel', 'Electric', 'Hybrid'].map((fuel) => <option key={fuel}>{fuel}</option>)}
      </SelectFilter>
      <SelectFilter label="Filter by transmission" value={filters.transmission} onChange={(value) => onChange('transmission', value)}>
        <option value="all">All transmissions</option>
        <option value="automatic">Automatic</option>
        <option value="manual">Manual</option>
      </SelectFilter>
      <SelectFilter label="Filter by price" value={filters.price} onChange={(value) => onChange('price', value)}>
        <option value="all">Any price</option>
        <option value="under-1">Under ₹1 Cr</option>
        <option value="1-3">₹1–3 Cr</option>
        <option value="3-5">₹3–5 Cr</option>
        <option value="over-5">Over ₹5 Cr</option>
      </SelectFilter>
      <SelectFilter label="Sort cars" value={filters.sort} onChange={(value) => onChange('sort', value)}>
        <option value="featured">Featured</option>
        <option value="price-low">Price: low to high</option>
        <option value="price-high">Price: high to low</option>
        <option value="newest">Newest first</option>
      </SelectFilter>
      <button type="button" className="av-reset-button" onClick={onReset}>Clear filters</button>
    </div>
  );
}
