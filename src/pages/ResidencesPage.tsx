import React, { useState, useMemo, useEffect } from 'react';
import {
  MagnifyingGlass as Search,
  SlidersHorizontal,
  WifiHigh as Wifi,
  CaretLeft as ChevronLeft,
  CaretRight as ChevronRight,
  X,
  ArrowsDownUp as ArrowUpDown,
  Check,
} from '@phosphor-icons/react';
import { useBooking } from '../context/BookingContext';
import { PROPERTIES } from '../data/properties';
import { RENTALS } from '../data/rentals';
import { Property, RentalProperty } from '../types';
import { CuratedImage } from '../components/CuratedImage';
import { RentalInquiryModal } from '../components/RentalInquiryModal';
import { useEditorialCardReveal } from '../hooks/useEditorialCardReveal';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'availability' | 'size-desc';

export const ResidencesPage: React.FC = () => {
  const { navigate, searchParams, updateSearchParam, formatPrice, showToast, catalogIntent, setCatalogIntent } = useBooking();

  const [activeCatalog, setActiveCatalog] = useState<'stays' | 'rent'>(catalogIntent);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState<string>(searchParams.destination || 'all');
  const [maxPrice, setMaxPrice] = useState<number>(500);
  const [selectedBedrooms, setSelectedBedrooms] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);

  const [filterFiber, setFilterFiber] = useState(false);
  const [filterWorkspace, setFilterWorkspace] = useState(false);
  const [filterBalcony, setFilterBalcony] = useState(false);
  const [filterPets, setFilterPets] = useState(false);

  const [cardPhotoIndex, setCardPhotoIndex] = useState<Record<string, number>>({});
  const [selectedRentalDrawer, setSelectedRentalDrawer] = useState<RentalProperty | null>(null);

  useEffect(() => {
    setActiveCatalog(catalogIntent);
  }, [catalogIntent]);

  useEffect(() => {
    setSelectedCity(searchParams.destination || 'all');
  }, [searchParams.destination]);

  const switchCatalog = (next: 'stays' | 'rent') => {
    setActiveCatalog(next);
    setCatalogIntent(next);
  };

  const cities = useMemo(() => {
    const list = Array.from(new Set(PROPERTIES.map(p => p.city)));
    return ['all', ...list];
  }, []);

  const filteredProperties = useMemo(() => {
    return PROPERTIES.filter(prop => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesQuery =
          prop.title.toLowerCase().includes(q) ||
          prop.city.toLowerCase().includes(q) ||
          prop.neighborhoodArea.toLowerCase().includes(q) ||
          prop.desc.toLowerCase().includes(q);
        if (!matchesQuery) return false;
      }

      if (selectedCity !== 'all' && prop.city.toLowerCase() !== selectedCity.toLowerCase()) {
        return false;
      }

      if (prop.pricePerNightUSD > maxPrice) return false;

      if (selectedBedrooms === '1' && prop.bedrooms !== 1) return false;
      if (selectedBedrooms === '2' && prop.bedrooms !== 2) return false;
      if (selectedBedrooms === '3+' && prop.bedrooms < 3) return false;

      if (filterFiber && prop.fiberSpeedMbps < 1000) return false;
      if (filterWorkspace && !prop.desc.toLowerCase().includes('work') && !prop.desc.toLowerCase().includes('desk')) return false;
      if (filterBalcony && !prop.desc.toLowerCase().includes('terrace') && !prop.desc.toLowerCase().includes('balcony')) return false;
      if (filterPets && !prop.desc.toLowerCase().includes('pet')) return false;

      return true;
    });
  }, [searchQuery, selectedCity, maxPrice, selectedBedrooms, filterFiber, filterWorkspace, filterBalcony, filterPets]);

  const sortedProperties = useMemo(() => {
    const items = [...filteredProperties];
    if (sortBy === 'price-asc') return items.sort((a, b) => a.pricePerNightUSD - b.pricePerNightUSD);
    if (sortBy === 'price-desc') return items.sort((a, b) => b.pricePerNightUSD - a.pricePerNightUSD);
    if (sortBy === 'availability') {
      return items.sort((a, b) => {
        if (a.tier === 'Flagship' && b.tier !== 'Flagship') return -1;
        if (b.tier === 'Flagship' && a.tier !== 'Flagship') return 1;
        return a.title.localeCompare(b.title);
      });
    }
    if (sortBy === 'size-desc') return items.sort((a, b) => b.scaleSqFt - a.scaleSqFt);
    return items;
  }, [filteredProperties, sortBy]);

  const filteredRentals = useMemo(() => {
    return RENTALS.filter(rental => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          rental.title.toLowerCase().includes(q) ||
          rental.city.toLowerCase().includes(q) ||
          rental.neighborhoodArea.toLowerCase().includes(q) ||
          rental.summary.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (selectedCity !== 'all' && rental.city.toLowerCase() !== selectedCity.toLowerCase()) {
        return false;
      }
      if (selectedBedrooms === '1' && rental.bedrooms !== 1) return false;
      if (selectedBedrooms === '2' && rental.bedrooms !== 2) return false;
      if (selectedBedrooms === '3+' && rental.bedrooms < 3) return false;
      return true;
    });
  }, [searchQuery, selectedCity, selectedBedrooms]);

  const handleNextPhoto = (e: React.MouseEvent, id: string, images: string[]) => {
    e.stopPropagation();
    setCardPhotoIndex(prev => ({ ...prev, [id]: ((prev[id] || 0) + 1) % images.length }));
  };

  const handlePrevPhoto = (e: React.MouseEvent, id: string, images: string[]) => {
    e.stopPropagation();
    setCardPhotoIndex(prev => ({ ...prev, [id]: ((prev[id] || 0) - 1 + images.length) % images.length }));
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCity('all');
    setMaxPrice(500);
    setSelectedBedrooms('all');
    setSortBy('featured');
    setFilterFiber(false);
    setFilterWorkspace(false);
    setFilterBalcony(false);
    setFilterPets(false);
    updateSearchParam('destination', 'all');
    showToast({
      title: 'Filters cleared',
      message: 'Showing all available homes across all ten cities.',
      type: 'info',
    });
  };

  useEditorialCardReveal(undefined, [sortedProperties, filteredRentals, activeCatalog]);

  const handleSelectResidence = (stay: Property) => {
    navigate(`/residences/${stay.slug}`);
  };

  const sortLabels: Record<SortOption, string> = {
    featured: 'Featured',
    'price-asc': 'Price: low to high',
    'price-desc': 'Price: high to low',
    availability: 'Immediate availability',
    'size-desc': 'Size: largest first',
  };

  return (
    <div className="w-full pt-12 sm:pt-16 pb-24 px-6 sm:px-12 lg:px-20 max-w-7xl mx-auto">
      <RentalInquiryModal rental={selectedRentalDrawer} onClose={() => setSelectedRentalDrawer(null)} />

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div>
          <h1 className="font-serif text-3xl sm:text-5xl text-[#1C1815] font-normal">
            {activeCatalog === 'stays' ? 'Short-stay homes' : 'Properties for rent'}
          </h1>
          <p className="text-sm sm:text-base text-[#6B6259] mt-3 max-w-2xl leading-relaxed">
            {activeCatalog === 'stays'
              ? 'Furnished apartments and townhouses ready for weekly or monthly bookings, set up with tested fiber and quiet bedrooms.'
              : 'Six- to twenty-four-month residential leases across all ten cities. Book an in-person tour or a video walkthrough with our local team.'}
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-lg bg-[#F1EDE5] border border-[#E4DFD5] shrink-0 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => switchCatalog('stays')}
            className={`px-4 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeCatalog === 'stays' ? 'bg-white text-[#1C1815] shadow-xs' : 'text-[#6B6259] hover:text-[#1C1815]'
            }`}
          >
            Short stays
          </button>
          <button
            type="button"
            onClick={() => switchCatalog('rent')}
            className={`px-4 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeCatalog === 'rent' ? 'bg-white text-[#1C1815] shadow-xs' : 'text-[#6B6259] hover:text-[#1C1815]'
            }`}
          >
            Properties for rent
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-[#E4DFD5] rounded-xl p-5 sm:p-6 mb-10 space-y-5">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="relative flex-1 lg:max-w-md">
            <Search className="w-4 h-4 text-[#6B6259] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by neighborhood, city, or feature..."
              className="w-full pl-10 pr-9 py-2.5 rounded-lg bg-[#FAF8F5] border border-[#E4DFD5] text-sm text-[#1C1815] placeholder-[#6B6259]/70 focus:outline-none focus:border-[#1C1815] transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B6259] hover:text-[#1C1815] p-1 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex-1 overflow-hidden">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar flex-nowrap py-1">
              {cities.map(city => {
                const active = selectedCity.toLowerCase() === city.toLowerCase();
                return (
                  <button
                    key={city}
                    onClick={() => {
                      setSelectedCity(city);
                      updateSearchParam('destination', city);
                    }}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1C1815] text-[#FAF8F5]'
                        : 'bg-[#FAF8F5] text-[#6B6259] hover:text-[#1C1815] border border-[#E4DFD5]'
                    }`}
                  >
                    {city === 'all' ? 'All cities' : city}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#E4DFD5] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-center">
          {activeCatalog === 'stays' && (
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-[#6B6259] font-medium">Max nightly rate</span>
                <span className="text-[#1C1815] font-semibold tabular-nums">{formatPrice(maxPrice)}</span>
              </div>
              <input
                type="range"
                min="150"
                max="500"
                step="10"
                value={maxPrice}
                onChange={e => setMaxPrice(Number(e.target.value))}
                className="w-full h-1.5 bg-[#F1EDE5] rounded-lg appearance-none cursor-pointer accent-[#B56A45]"
              />
            </div>
          )}

          <div>
            <span className="text-[#6B6259] font-medium text-xs block mb-2">Bedrooms</span>
            <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-[#FAF8F5] border border-[#E4DFD5] text-xs">
              {['all', '1', '2', '3+'].map(b => (
                <button
                  key={b}
                  onClick={() => setSelectedBedrooms(b)}
                  className={`py-1.5 rounded-md text-center transition-colors font-medium cursor-pointer ${
                    selectedBedrooms === b ? 'bg-[#1C1815] text-[#FAF8F5]' : 'text-[#6B6259] hover:text-[#1C1815]'
                  }`}
                >
                  {b === 'all' ? 'Any' : b}
                </button>
              ))}
            </div>
          </div>

          {activeCatalog === 'stays' && (
            <div className="sm:col-span-2 flex items-center flex-wrap gap-2 pt-1">
              <button
                onClick={() => setFilterFiber(!filterFiber)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
                  filterFiber
                    ? 'bg-[#E9F2ED] text-[#2D5A46] border border-[#2D5A46]/40'
                    : 'bg-[#FAF8F5] text-[#6B6259] border border-[#E4DFD5] hover:text-[#1C1815]'
                }`}
              >
                <Wifi className="w-3.5 h-3.5" />
                <span>1 Gbps fiber</span>
              </button>

              <button
                onClick={() => setFilterWorkspace(!filterWorkspace)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  filterWorkspace
                    ? 'bg-[#1C1815] text-[#FAF8F5]'
                    : 'bg-[#FAF8F5] text-[#6B6259] border border-[#E4DFD5] hover:text-[#1C1815]'
                }`}
              >
                Desk and chair
              </button>

              <button
                onClick={() => setFilterBalcony(!filterBalcony)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  filterBalcony
                    ? 'bg-[#1C1815] text-[#FAF8F5]'
                    : 'bg-[#FAF8F5] text-[#6B6259] border border-[#E4DFD5] hover:text-[#1C1815]'
                }`}
              >
                Balcony or terrace
              </button>

              <button
                onClick={() => setFilterPets(!filterPets)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  filterPets
                    ? 'bg-[#1C1815] text-[#FAF8F5]'
                    : 'bg-[#FAF8F5] text-[#6B6259] border border-[#E4DFD5] hover:text-[#1C1815]'
                }`}
              >
                Pet friendly
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Results Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 text-sm text-[#6B6259]">
        <div className="flex items-center gap-2 tabular-nums">
          <span className="text-[#1C1815] font-semibold">
            {activeCatalog === 'stays' ? sortedProperties.length : filteredRentals.length}
          </span>
          <span>
            {activeCatalog === 'stays'
              ? sortedProperties.length === 1 ? 'short-stay home' : 'short-stay homes'
              : filteredRentals.length === 1 ? 'rental property' : 'rental properties'}
          </span>
          {(selectedCity !== 'all' || searchQuery || selectedBedrooms !== 'all') && (
            <button onClick={resetFilters} className="ml-2 underline text-[#1C1815] hover:text-[#B56A45] cursor-pointer">
              Clear filters
            </button>
          )}
        </div>

        {activeCatalog === 'stays' && (
          <div className="relative">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-[#6B6259]">Sort:</span>
              <button
                type="button"
                onClick={() => setSortDropdownOpen(prev => !prev)}
                className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-[#E4DFD5] hover:border-[#1C1815] text-xs font-medium text-[#1C1815] transition-colors cursor-pointer"
              >
                <ArrowUpDown className="w-3.5 h-3.5 text-[#6B6259]" />
                <span>{sortLabels[sortBy]}</span>
              </button>
            </div>

            {sortDropdownOpen && (
              <div
                className="absolute right-0 top-full mt-2 w-60 bg-white border border-[#E4DFD5] rounded-xl p-1.5 shadow-lg z-40 animate-fadeIn"
                onClick={() => setSortDropdownOpen(false)}
              >
                {(Object.keys(sortLabels) as SortOption[]).map(key => (
                  <button
                    key={key}
                    onClick={() => setSortBy(key)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      sortBy === key
                        ? 'bg-[#1C1815] text-[#FAF8F5] font-medium'
                        : 'text-[#6B6259] hover:bg-[#F1EDE5] hover:text-[#1C1815]'
                    }`}
                  >
                    <span>{sortLabels[key]}</span>
                    {sortBy === key && <Check className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Catalog View: Short Stays */}
      {activeCatalog === 'stays' ? (
        sortedProperties.length === 0 ? (
          <div className="bg-white border border-[#E4DFD5] rounded-xl p-12 text-center my-8">
            <SlidersHorizontal className="w-8 h-8 text-[#6B6259] mx-auto mb-3" />
            <h3 className="font-sans text-xl font-semibold text-[#1C1815]">No homes match your filters</h3>
            <p className="text-sm text-[#6B6259] mt-2 max-w-md mx-auto">
              Try raising the maximum nightly rate, selecting all cities, or turning off some filters.
            </p>
            <button
              onClick={resetFilters}
              className="mt-6 px-6 py-2.5 rounded-lg bg-[#1C1815] text-[#FAF8F5] text-sm font-medium cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {sortedProperties.map((stay, idx) => {
              const images = stay.galleryImages.length > 0 ? stay.galleryImages : [stay.heroImage];
              const activeIndex = cardPhotoIndex[stay.id] || 0;
              const currentImg = images[activeIndex];

              return (
                <article
                  key={stay.id}
                  onClick={() => handleSelectResidence(stay)}
                  className="editorial-card group cursor-pointer rounded-xl bg-white border border-[#E4DFD5] hover:border-[#C5BDB0] overflow-hidden flex flex-col justify-between transition-colors"
                >
                  <div>
                    <div className="relative h-72 sm:h-80 w-full overflow-hidden bg-[#EAE5DC]">
                      <CuratedImage
                        src={currentImg}
                        alt={stay.title}
                        className="group-hover:scale-105 transition-transform duration-700 ease-out"
                        containerClassName="w-full h-full"
                        priority={idx < 2}
                      />

                      {images.length > 1 && (
                        <div className="absolute inset-x-3 top-1/2 -translate-y-1/2 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            type="button"
                            onClick={e => handlePrevPhoto(e, stay.id, images)}
                            className="w-8 h-8 rounded-lg bg-white/95 border border-[#E4DFD5] flex items-center justify-center text-[#1C1815] hover:bg-white cursor-pointer"
                            aria-label="Previous photo"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={e => handleNextPhoto(e, stay.id, images)}
                            className="w-8 h-8 rounded-lg bg-white/95 border border-[#E4DFD5] flex items-center justify-center text-[#1C1815] hover:bg-white cursor-pointer"
                            aria-label="Next photo"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="p-6">
                      <div className="text-sm font-medium text-[#B56A45]">
                        {stay.neighborhoodArea}, {stay.country}
                      </div>

                      <h3 className="font-sans text-xl font-semibold text-[#1C1815] mt-1 group-hover:text-[#B56A45] transition-colors">
                        {stay.title}
                      </h3>

                      <p className="text-sm text-[#6B6259] mt-2 line-clamp-2 leading-relaxed">
                        {stay.desc}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 py-4 border-t border-[#E4DFD5] bg-[#FAF8F5]/60 flex items-center justify-between gap-3 text-sm tabular-nums">
                    <span className="text-[#6B6259]">
                      {stay.bedrooms} {stay.bedrooms === 1 ? 'bed' : 'beds'}, {stay.scaleSqFt.toLocaleString()} sq ft
                    </span>

                    <div className="flex items-baseline gap-1 shrink-0">
                      <span className="text-lg font-semibold text-[#1C1815]">
                        {formatPrice(stay.pricePerNightUSD)}
                      </span>
                      <span className="text-xs text-[#6B6259]">/ night</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )
      ) : (
        /* Catalog View: Properties for Rent */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRentals.map(rental => {
            const images = rental.galleryImages.length > 0 ? rental.galleryImages : [rental.heroImage];
            const activeIndex = cardPhotoIndex[rental.id] || 0;
            const currentImg = images[activeIndex];

            return (
              <article
                key={rental.id}
                className="editorial-card bg-white border border-[#E4DFD5] hover:border-[#C5BDB0] rounded-xl overflow-hidden flex flex-col justify-between transition-colors"
              >
                <div>
                  <div className="relative aspect-[4/3] bg-[#EAE5DC] overflow-hidden group">
                    <CuratedImage
                      src={currentImg}
                      alt={rental.title}
                      containerClassName="w-full h-full"
                      className="group-hover:scale-105 transition-transform duration-500 ease-out"
                    />
                    {images.length > 1 && (
                      <div className="absolute inset-x-3 top-1/2 -translate-y-1/2 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={e => handlePrevPhoto(e, rental.id, images)}
                          className="w-8 h-8 rounded-lg bg-white/95 border border-[#E4DFD5] flex items-center justify-center text-[#1C1815] cursor-pointer"
                          aria-label="Previous photo"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={e => handleNextPhoto(e, rental.id, images)}
                          className="w-8 h-8 rounded-lg bg-white/95 border border-[#E4DFD5] flex items-center justify-center text-[#1C1815] cursor-pointer"
                          aria-label="Next photo"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="p-5">
                    <div className="text-sm font-medium text-[#B56A45]">
                      {rental.neighborhoodArea}
                    </div>
                    <h3 className="font-sans text-lg font-semibold text-[#1C1815] mt-1">{rental.title}</h3>
                    <p className="text-sm text-[#6B6259] mt-2 line-clamp-2 leading-relaxed">{rental.summary}</p>
                    <div className="text-xs text-[#6B6259] mt-3 pt-3 border-t border-[#E4DFD5] tabular-nums">
                      {rental.bedrooms} beds, {rental.scaleSqFt.toLocaleString()} sq ft · {rental.leaseTerms}
                    </div>
                  </div>
                </div>

                <div className="px-5 py-4 border-t border-[#E4DFD5] bg-[#FAF8F5]/60 flex items-center justify-between gap-3">
                  <div className="tabular-nums">
                    <span className="text-lg font-semibold text-[#1C1815]">
                      {formatPrice(rental.monthlyRentUSD)}
                    </span>
                    <span className="text-xs text-[#6B6259] ml-1">/ month</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedRentalDrawer(rental)}
                    className="px-4 py-2 rounded-lg bg-[#1C1815] hover:bg-[#332C26] text-[#FAF8F5] text-sm font-medium cursor-pointer whitespace-nowrap"
                  >
                    Book viewing
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
