import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { assets, cities } from "../assets/data";

const Hero = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useState({
    city: "",
    type: "",
    minPrice: "",
    maxPrice: "",
  });

  const propertyTypes = ["APARTMENT", "HOUSE", "VILLA", "LAND", "OFFICE", "SHOP"];

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchParams.city) params.append("city", searchParams.city);
    if (searchParams.type) params.append("type", searchParams.type);
    if (searchParams.minPrice) params.append("minPrice", searchParams.minPrice);
    if (searchParams.maxPrice) params.append("maxPrice", searchParams.maxPrice);
    
    navigate(`/listing?${params.toString()}`);
  };

  return (
    <section className="h-screen w-screen bg-[url('/src/assets/bg.png')] bg-cover bg-center bg-no-repeat">
      <div className="max-padd-container h-screen w-screen">
        {/* Overlay */}
        <div className="absolute inset-0 bg-black/10 z-0">
          {/* Container */}
          <div className="relative flex justify-end mx-auto flex-col gap-4 h-full py-6 sm:pt-18 z-10">
            {/* Content */}
            <div className="flex flex-col mt-12 text-white">
              <button className="max-w-80 flex items-center space-x-3 border border-white medium-13 rounded-full px-4 pr-0.5 py-1 cursor-pointer">
                <span>Explore how we simplify stays and spaces</span>
                <span className="flexCenter size-6 p-1 rounded-full bg-white">
                  <img src={assets.right} alt="rightIcon" width={20} />
                </span>
              </button>
              <h2 className='h2 capitalize leading-tight mt-3 my-2 text-white'>
                Explore{" "}
                <span className="bg-gradient-to-r from-secondary to-white bg-clip-text text-transparent">
                  exceptional properties
                </span>{" "}
                located in stunning surroundings.
              </h2>
            </div>
            {/*Search Form */}
            <form onSubmit={handleSearch} className="bg-white text-gray-500 rounded-lg px-6 py-4 flex flex-col lg:flex-row gap-4 lg:gap-x-8 max-w-md lg:max-w-full ring-1 ring-slate-900/5 relative">
              <div className="flex flex-col w-full">
                <div className="flex items-center gap-2">
                  <img src={assets.pin} alt="pinIcon" width={20} />
                  <label htmlFor="destinationInput">Location</label>
                </div>
                <input
                  list="destinations"
                  id="destinationInput"
                  type="text"
                  className="rounded border border-gray-200 px-3 py-1.5 mt-1.5 text-sm outline-none"
                  placeholder="City or District..."
                  value={searchParams.city}
                  onChange={(e) => setSearchParams({ ...searchParams, city: e.target.value })}
                />
                <datalist id="destinations">
                  {cities.map((city, index) => (
                    <option value={city} key={index} />
                  ))}
                </datalist>
              </div>
              <div className="flex flex-col w-full">
                <div className="flex items-center gap-2">
                  <img src={assets.calendar} alt="typeIcon" width={20} />
                  <label htmlFor="propertyType">Property Type</label>
                </div>
                <select
                  id="propertyType"
                  className="rounded border border-gray-200 px-3 py-1.5 mt-1.5 text-sm outline-none bg-white"
                  value={searchParams.type}
                  onChange={(e) => setSearchParams({ ...searchParams, type: e.target.value })}
                >
                  <option value="">All Types</option>
                  {propertyTypes.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col w-full">
                <div className="flex items-center gap-2">
                  <img src={assets.user} alt="priceIcon" width={20} />
                  <label>Min Price</label>
                </div>
                <input
                  type="number"
                  className="rounded border border-gray-200 px-3 py-1.5 mt-1.5 text-sm outline-none"
                  placeholder="0"
                  value={searchParams.minPrice}
                  onChange={(e) => setSearchParams({ ...searchParams, minPrice: e.target.value })}
                />
              </div>
              <div className="flex flex-col w-full">
                <div className="flex items-center gap-2">
                  <img src={assets.user} alt="priceIcon" width={20} />
                  <label>Max Price</label>
                </div>
                <input
                  type="number"
                  className="rounded border border-gray-200 px-3 py-1.5 mt-1.5 text-sm outline-none"
                  placeholder="Any"
                  value={searchParams.maxPrice}
                  onChange={(e) => setSearchParams({ ...searchParams, maxPrice: e.target.value })}
                />
              </div>
              <button
                type="submit"
                className="flex
                items-center justify-center gap-1 rounded-md
                bg-black py-3 px-6 text-white my-auto
                cursor-pointer max-md:w-full max-md:py-1"
              >
                <img
                  src={assets.search}
                  alt="searchIcon"
                  width={20}
                  className="invert"
                />
                <span>Search</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
