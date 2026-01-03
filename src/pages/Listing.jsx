import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import Item from "../components/Item";

const Listing = () => {
  const { properties, loading, getProperties } = useAppContext();
  const [searchParams] = useSearchParams();
  
  const [filters, setFilters] = useState({
    type: "",
    city: "",
    minPrice: "",
    maxPrice: "",
    minArea: "",
    maxArea: "",
    sortBy: "createdAt",
    sortDir: "desc"
  });

  const propertyTypes = ["APARTMENT", "HOUSE", "VILLA", "LAND", "OFFICE", "SHOP"];
  const cities = ["Ho Chi Minh City", "Ha Noi", "Da Nang", "Can Tho", "Hai Phong"];
  const sortOptions = [
    { label: "Newest First", value: "createdAt-desc" },
    { label: "Price: Low to High", value: "price-asc" },
    { label: "Price: High to Low", value: "price-desc" },
    { label: "Area: Small to Large", value: "area-asc" },
    { label: "Area: Large to Small", value: "area-desc" }
  ];

  // Load filters from URL search params on mount
  useEffect(() => {
    const urlCity = searchParams.get("city");
    const urlType = searchParams.get("type");
    const urlMinPrice = searchParams.get("minPrice");
    const urlMaxPrice = searchParams.get("maxPrice");
    
    if (urlCity || urlType || urlMinPrice || urlMaxPrice) {
      setFilters(prev => ({
        ...prev,
        city: urlCity || "",
        type: urlType || "",
        minPrice: urlMinPrice || "",
        maxPrice: urlMaxPrice || "",
      }));
    }
  }, [searchParams]);

  // Apply filters
  const handleApplyFilters = () => {
    const params = {};
    if (filters.type) params.type = filters.type;
    if (filters.city) params.city = filters.city;
    if (filters.minPrice) params.minPrice = filters.minPrice;
    if (filters.maxPrice) params.maxPrice = filters.maxPrice;
    if (filters.minArea) params.minArea = filters.minArea;
    if (filters.maxArea) params.maxArea = filters.maxArea;
    params.sortBy = filters.sortBy;
    params.sortDir = filters.sortDir;
    
    getProperties(params);
  };

  // Handle sort change
  const handleSortChange = (e) => {
    const [sortBy, sortDir] = e.target.value.split('-');
    setFilters(prev => ({ ...prev, sortBy, sortDir }));
  };

  // Auto-apply filters when changed
  useEffect(() => {
    handleApplyFilters();
  }, [filters]);

  return (
    <div className="bg-gradient-to-r from-[#fffbee] to-white py-16 pt-28">
      <div className="max-padd-container flex flex-col sm:flex-row gap-8 mb-16">
        {/* Filters */}
        <div className="bg-secondary/10 ring-1 ring-slate-900/5 p-4 sm:min-w-60 rounded-xl overflow-y-auto max-h-[600px]">
          {/* Sort By */}
          <div className="py-3">
            <h5 className="h5 mb-3">Sort By</h5>
            <select 
              value={`${filters.sortBy}-${filters.sortDir}`}
              onChange={handleSortChange}
              className="bg-white border border-slate-900/10 outline-none text-gray-30 medium-14 h-10 w-full rounded px-2"
            >
              {sortOptions.map((option, index) => (
                <option key={index} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Property Type */}
          <div className="py-3 mt-2 border-t pt-4">
            <h5 className="h5 mb-3">Property Type</h5>
            <select
              value={filters.type}
              onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value }))}
              className="bg-white border border-slate-900/10 outline-none text-gray-30 medium-14 h-10 w-full rounded px-2"
            >
              <option value="">All Types</option>
              {propertyTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {/* City */}
          <div className="py-3 mt-2 border-t pt-4">
            <h5 className="h5 mb-3">City</h5>
            <select
              value={filters.city}
              onChange={(e) => setFilters(prev => ({ ...prev, city: e.target.value }))}
              className="bg-white border border-slate-900/10 outline-none text-gray-30 medium-14 h-10 w-full rounded px-2"
            >
              <option value="">All Cities</option>
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

          {/* Price Range */}
          <div className="py-3 mt-2 border-t pt-4">
            <h5 className="h5 mb-3">Price Range (VNĐ)</h5>
            <div className="flex gap-2 mb-2">
              <input
                type="number"
                placeholder="Min"
                value={filters.minPrice}
                onChange={(e) => setFilters(prev => ({ ...prev, minPrice: e.target.value }))}
                className="bg-white border border-slate-900/10 outline-none text-gray-30 medium-14 h-10 w-full rounded px-2"
              />
              <input
                type="number"
                placeholder="Max"
                value={filters.maxPrice}
                onChange={(e) => setFilters(prev => ({ ...prev, maxPrice: e.target.value }))}
                className="bg-white border border-slate-900/10 outline-none text-gray-30 medium-14 h-10 w-full rounded px-2"
              />
            </div>
          </div>

          {/* Area Range */}
          <div className="py-3 mt-2 border-t pt-4">
            <h5 className="h5 mb-3">Area (m²)</h5>
            <div className="flex gap-2 mb-2">
              <input
                type="number"
                placeholder="Min"
                value={filters.minArea}
                onChange={(e) => setFilters(prev => ({ ...prev, minArea: e.target.value }))}
                className="bg-white border border-slate-900/10 outline-none text-gray-30 medium-14 h-10 w-full rounded px-2"
              />
              <input
                type="number"
                placeholder="Max"
                value={filters.maxArea}
                onChange={(e) => setFilters(prev => ({ ...prev, maxArea: e.target.value }))}
                className="bg-white border border-slate-900/10 outline-none text-gray-30 medium-14 h-10 w-full rounded px-2"
              />
            </div>
          </div>

          {/* Clear Filters */}
          <button
            onClick={() => {
              setFilters({
                type: "",
                city: "",
                minPrice: "",
                maxPrice: "",
                minArea: "",
                maxArea: "",
                sortBy: "createdAt",
                sortDir: "desc"
              });
            }}
            className="mt-4 w-full bg-secondary text-white py-2 rounded hover:bg-secondary/90 transition-colors medium-14"
          >
            Clear All Filters
          </button>
        </div>
        {/* Right Side */}
        <div className="min-h-[97vh] overflow-y-scroll rounded-xl flex-1">
          {/* Property Count */}
          {!loading && (
            <div className="mb-4 text-gray-600">
              <p className="medium-14">
                {properties.length > 0 
                  ? `Displaying ${properties.length} ${properties.length === 1 ? 'property' : 'properties'}` 
                  : 'No properties available'}
              </p>
            </div>
          )}

          {loading ? (
            <div className="text-center text-gray-500 mt-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-secondary mx-auto"></div>
              <p className="mt-4">Loading properties...</p>
            </div>
          ) : properties.length > 0 ? (
            <div className="grid gap-6 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
              {properties.map((property) => (
                <Item key={property.id} property={property} />
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-500 mt-20">
              <p className="text-lg">No properties found matching your filters.</p>
              <p className="text-sm mt-2">Try adjusting your search criteria.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Listing;
