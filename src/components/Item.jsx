import React from "react";
import { Link } from "react-router-dom";
import { assets } from "../assets/data";
import { useAppContext } from "../context/AppContext";

const Item = ({ property }) => {
  const {currency} = useAppContext();
  return (
    <Link
      to={"/listing/" + property.id}
      className="block rounded-lg bg-white ring-1 ring-slate-900/5"
    >
      {/* Image */}
      <div className="relative">
        <img
          src={property.images[0]}
          alt={property.title}
          className="h-[13rem] w-full aspect-square object-cover
            rounded-t-xl"
        />
      </div>
      {/* info */}
      <div className="p-3">
        <div className="flexBetween">
          <h5 className="bold-16 my-1">{property.type}</h5>
          <h5 className="bold-15 text-secondary">
            {currency}{property.price ? property.price.toLocaleString() : 'N/A'}
          </h5>
        </div>
        <h4 className="h4 line-clamp-1">{property.title}</h4>
        <div className="flexCenter gap-4 py-2">
          <p className="flexCenter gap-x-2 border-r border-slate-900/50 pr-4 font-[500]">
            <img src={assets.bed} alt="facilitiesIcon" width={21} />
            {property.bedrooms || 0}
          </p>
          <p
            className="flexCenter gap-x-2 border-r
border-slate-900/50 pr-4 font-[500]"
          >
            <img src={assets.bath} alt="facilitiesIcon" width={21} />
            {property.bathrooms || 0}
          </p>
          <p
            className="flexCenter gap-x-2 border-r
border-slate-900/50 pr-4 font-[500]"
          >
            <img src={assets.car} alt="facilitiesIcon" width={21} />
            {property.parkingSpots || 0}
          </p>
          <p className="flexCenter gap-x-2 pr-4 font-[500]">
            <img src={assets.ruler} alt="facilitiesIcon" width={21} />
            {property.area} m²
          </p>
        </div>
        <p className="pt-2 mb-4 line-clamp-2">{property.description}</p>
      </div>
    </Link>
  );
};

export default Item;
