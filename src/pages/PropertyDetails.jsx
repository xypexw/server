import React, { useEffect, useState } from "react";
import { useAppContext } from "../context/AppContext";
import { useParams } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";
import PropertyImages from "../components/PropertyImages";
import { assets } from "../assets/data";

const PropertyDetails = () => {
  const { currency, properties, api } = useAppContext();
  const { user, isSignedIn } = useUser();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loadingFavorite, setLoadingFavorite] = useState(false);
  const [bookingDate, setBookingDate] = useState("");
  const [bookingMessage, setBookingMessage] = useState("");
  const { id } = useParams();
  
  useEffect(() => {
    fetchPropertyDetails();
  }, [id]);

  const fetchPropertyDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      console.log("Fetching property:", id);
      const response = await fetch(`http://localhost:8080/api/properties/${id}`);
      console.log("Response status:", response.status);
      if (response.ok) {
        const data = await response.json();
        console.log("Property data:", data);
        setProperty(data);
        checkFavoriteStatus();
      } else {
        setError("Failed to load property details");
      }
    } catch (error) {
      console.error("Error fetching property:", error);
      setError("Error loading property: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Check if property is favorited
  const checkFavoriteStatus = async () => {
    if (!isSignedIn || !id) return;
    try {
      const result = await api.checkFavorite(id);
      setIsFavorite(result.isFavorite);
    } catch (error) {
      console.error("Failed to check favorite status:", error);
    }
  };

  // Toggle favorite
  const handleFavoriteToggle = async () => {
    console.log("Toggle favorite - isSignedIn:", isSignedIn);
    console.log("User:", user);
    
    if (!isSignedIn) {
      alert("Please sign in to save favorites. Click on Login button to continue.");
      return;
    }
    
    setLoadingFavorite(true);
    try {
      console.log("Calling API to toggle favorite for property:", id);
      if (isFavorite) {
        const result = await api.removeFromFavorites(id);
        console.log("Remove result:", result);
        setIsFavorite(false);
        alert("Removed from favorites!");
      } else {
        const result = await api.addToFavorites(id);
        console.log("Add result:", result);
        setIsFavorite(true);
        alert("Added to favorites!");
      }
    } catch (error) {
      console.error("Favorite error details:", error);
      console.error("Error message:", error.message);
      console.error("Error stack:", error.stack);
      alert("Failed to update favorite: " + error.message);
    } finally {
      setLoadingFavorite(false);
    }
  };

  // Handle booking
  const handleBooking = async (e) => {
    e.preventDefault();
    if (!isSignedIn) {
      alert("Please sign in to book a viewing");
      return;
    }
    
    if (!bookingDate) {
      alert("Please select a date");
      return;
    }

    try {
      await api.createBooking({
        propertyId: parseInt(id),
        bookingDate: bookingDate,
        message: bookingMessage || "I would like to view this property"
      });
      alert("Booking request sent successfully!");
      setBookingDate("");
      setBookingMessage("");
    } catch (error) {
      alert("Failed to create booking: " + error.message);
    }
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-r from-[#fffbee] to-white py-16 pt-28">
        <div className="max-padd-container text-center">
          <p className="text-xl">Loading property details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gradient-to-r from-[#fffbee] to-white py-16 pt-28">
        <div className="max-padd-container text-center">
          <p className="text-xl text-red-500">{error}</p>
          <button onClick={() => window.location.href = '/listing'} className="mt-4 px-6 py-2 bg-secondary text-white rounded-lg">
            Back to Listings
          </button>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="bg-gradient-to-r from-[#fffbee] to-white py-16 pt-28">
        <div className="max-padd-container text-center">
          <p className="text-xl">Property not found</p>
          <button onClick={() => window.location.href = '/listing'} className="mt-4 px-6 py-2 bg-secondary text-white rounded-lg">
            Back to Listings
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-[#fffbee] to-white py-16 pt-28">
      <div className="max-padd-container">
          {/* Image */}
          <PropertyImages property={property} />
          {/* container */}
          <div className="flex flex-col xl:flex-row gap-8 mt-6">
            {/* Left Side */}
            <div className="p-4 flex-2 rounded-xl border border-slate-900/10">
              <p className="flexStart gap-x-2">
                <img src={assets.pin} alt="" width={19} />
                <span>{property.address}</span>
              </p>
              <div className="flex justify-between flex-col sm:flex-row sm:items-end mt-3">
                <div className="flex items-center gap-3 flex-1">
                  <h3 className="h3">{property.title}</h3>
                  <button
                    onClick={handleFavoriteToggle}
                    disabled={loadingFavorite}
                    className={`p-2 rounded-full transition-all ${
                      isFavorite 
                        ? 'bg-red-500 text-white' 
                        : 'bg-gray-200 hover:bg-gray-300'
                    } ${loadingFavorite ? 'opacity-50 cursor-not-allowed' : ''}`}
                    title={isFavorite ? "Remove from favorites" : "Add to favorites"}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill={isFavorite ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </button>
                </div>
                <div className="bold-18">
                  {currency}{property.price ? property.price.toLocaleString() : 'N/A'}
                </div>
              </div>

              <div className="flex justify-between items-start my-1">
                <h4 className="h4 text-secondary">{property.type}</h4>
                <div className="flex items-baseline gap-2 text-secondary relative top-1.5">
                  <h4 className="bold-18 relative bottom-0.5 text-black">
                    5.0
                  </h4>
                  <img src={assets.star} alt="star icon" width={18} />
                  <img src={assets.star} alt="star icon" width={18} />
                  <img src={assets.star} alt="star icon" width={18} />
                  <img src={assets.star} alt="star icon" width={18} />
                  <img src={assets.star} alt="star icon" width={18} />
                </div>
              </div>

              <div className="flex gap-x-4 mt-3">
                <p className="flexCenter gap-x-2 border-r border-slate-900/50 pr-4 font-[500]">
                  <img src={assets.bed} alt="" width={19} />
                  {property.bedrooms || 0} Beds
                </p>
                <p className="flexCenter gap-x-2 border-r border-slate-900/50 pr-4 font-[500]">
                  <img src={assets.bath} alt="" width={19} />
                  {property.bathrooms || 0} Baths
                </p>
                <p className="flexCenter gap-x-2 border-r border-slate-900/50 pr-4 font-[500]">
                  <img src={assets.ruler} alt="" width={19} />
                  {property.area || 0} m²
                </p>
              </div>
              <div className="mt-6">
                <h4 className="h4 mt-4 mb-1">Property Details</h4>
                <p className="mb-4">{property.description}</p>
              </div>
              <h4 className="h4 mt-6 mb-2">Amenities</h4>
              <div className="flex gap-3">
                {property.amenities && property.amenities.length > 0 ? (
                  property.amenities.map((amenity, index) => (
                    <div
                      key={index}
                      className="p-3 py-1 rounded-lg bg-secondary/10 ring-1 ring-slate-900/10 text-sm"
                    >
                      {amenity}
                    </div>
                  ))
                ) : (
                  <div className="text-gray-500">No amenities listed</div>
                )}
              </div>
              {/* Form | Book Viewing */}
              <form onSubmit={handleBooking} className="text-gray-500 bg-secondary/10 rounded-lg px-6 py-4 flex flex-col gap-4 max-w-md lg:max-w-full ring-1 ring-slate-900/5 relative mt-10">
                <h4 className="h4 text-black">Schedule a Viewing</h4>
                <div className="flex flex-col w-full">
                  <div className="flex items-center gap-2">
                    <img src={assets.calendar} alt="calendarIcon" width={20} />
                    <label htmlFor="bookingDate">Viewing Date & Time</label>
                  </div>
                  <input
                    type="datetime-local"
                    id="bookingDate"
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="rounded bg-white border border-gray-200 p-3 py-2 mt-1.5 text-sm outline-none"
                    required
                  />
                </div>
                <div className="flex flex-col w-full">
                  <label htmlFor="bookingMessage">Message (Optional)</label>
                  <textarea
                    id="bookingMessage"
                    value={bookingMessage}
                    onChange={(e) => setBookingMessage(e.target.value)}
                    placeholder="Any special requests or questions?"
                    rows={3}
                    className="rounded bg-white border border-gray-200 p-3 py-2 mt-1.5 text-sm outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="flexCenter gap-1 rounded-md btn-dark py-2"
                >
                  <img
                    src={assets.calendar}
                    alt="calendarIcon"
                    width={20}
                    className="invert"
                  />
                  <span>Book Viewing</span>
                </button>
                {!isSignedIn && (
                  <p className="text-xs text-center text-red-500">
                    Please sign in to book a viewing
                  </p>
                )}
              </form>
            </div>
            {/* Right Side */}
            <div className="flex-1 max-w-sm">
              <div className="p-6 rounded-xl border border-slate-900/10">
                <h4 className="h4 mb-3">Contact Agent</h4>
                <form className="flex flex-col gap-4">
                  <input
                    type="text"
                    placeholder="Your Name"
                    className="p-2 py-1 border border-gray-300 rounded-md text-sm"
                    required
                  />
                  <input
                    type="email"
                    placeholder="Your Email"
                    className="p-2 py-1 border border-gray-300 rounded-md text-sm"
                    required
                  />
                  <textarea
                    rows={4}
                    placeholder="Your Message"
                    className="p-2 py-1 border border-gray-300 rounded-md text-sm"
                    required
                  />
                  <button
                    type="submit"
                    className="btn-secondary rounded-lg py-1.5"
                  >
                    Send Message
                  </button>
                </form>
                {property.agent && (
                  <>
                    <h4 className="h4 mb-3 mt-8">Property Agent</h4>
                    <div className="text-sm w-full divide-y divide-gray-500/30 border border-gray-500/30 rounded">
                      <div className="flex items-start justify-between p-3">
                        <div>
                          <div className="flex items-center space-x-2">
                            <h5>{property.agent.name}</h5>
                            <p className="bg-green-500/20 px-2 py-0.5 rounded-full text-xs text-green-600 border border-green-500/30">
                              Agent
                            </p>
                          </div>
                          <p className="text-xs text-gray-500">{property.agent.email}</p>
                        </div>
                        {property.agent.avatar && (
                          <img
                            src={property.agent.avatar}
                            alt={property.agent.name}
                            className="h-10 w-10 rounded-full object-cover"
                          />
                        )}
                      </div>
                      {property.agent.phoneNumber && (
                        <div className="flexStart gap-2 p-2">
                          <div className="bg-green-500/20 p-1 rounded-full border border-green-500/30">
                            <img src={assets.phone} alt="" width={14} />
                          </div>
                          <p>{property.agent.phoneNumber}</p>
                        </div>
                      )}
                      <div className="flex items-center divide-x divide-gray-500/30">
                        <a 
                          href={`mailto:${property.agent.email}`}
                          className="flex items-center justify-center gap-2 w-1/2 py-3 cursor-pointer hover:bg-gray-50"
                        >
                          <img src={assets.mail} alt="" width={19} />
                          Send Email
                        </a>
                        {property.agent.phoneNumber && (
                          <a 
                            href={`tel:${property.agent.phoneNumber}`}
                            className="flex items-center justify-center gap-2 w-1/2 py-3 cursor-pointer hover:bg-gray-50"
                          >
                            <img src={assets.phone} alt="" width={19} />
                            Call Now
                          </a>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
  );
};

export default PropertyDetails;
