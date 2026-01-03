import React, { useEffect, useState } from "react";
import { useAppContext } from "../context/AppContext";
import { useUser } from "@clerk/clerk-react";
import { assets } from "../assets/data";

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const { currency, api } = useAppContext();
  const { isSignedIn } = useUser();

  const getUserBooking = async () => {
    if (!isSignedIn) return;
    
    setLoading(true);
    try {
      const response = await api.getUserBookings({ page: 0, size: 50 });
      setBookings(response.content || []);
    } catch (error) {
      console.error("Failed to load bookings:", error);
      alert("Failed to load bookings: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!confirm("Are you sure you want to cancel this booking?")) return;
    
    try {
      await api.cancelBooking(bookingId);
      alert("Booking cancelled successfully!");
      getUserBooking(); // Reload bookings
    } catch (error) {
      alert("Failed to cancel booking: " + error.message);
    }
  };

  useEffect(() => {
    if (isSignedIn) {
      getUserBooking();
    }
  }, [isSignedIn]);

  if (!isSignedIn) {
    return (
      <div className="max-padd-container bg-gradient-to-r from-[#fffbee] to-white py-16 pt-28">
        <div className="text-center">
          <h2 className="h2 mb-4">My Bookings</h2>
          <p className="text-gray-500">Please sign in to view your bookings</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-padd-container bg-gradient-to-r from-[#fffbee] to-white py-16 pt-28">
      <h2 className="h2 mb-6">My Bookings</h2>
      
      {loading ? (
        <div className="text-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-secondary mx-auto"></div>
          <p className="mt-4 text-gray-500">Loading bookings...</p>
        </div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-500">You don't have any bookings yet</p>
        </div>
      ) : (
        bookings.map((booking) => (
        <div key={booking.id} className="bg-white ring-1 ring-slate-900/5 p-4 mt-3 rounded-lg">
          {/* Property Info */}
          <div className="flex justify-between items-start mb-3">
            <div className="flex-1">
              <h5 className="h5 capitalize mb-2">{booking.propertyTitle}</h5>
              <div className="flex gap-4 text-sm">
                <div className="flex items-center gap-x-2">
                  <img src={assets.calendar} alt="" width={16} />
                  <p>{new Date(booking.bookingDate).toLocaleString()}</p>
                </div>
              </div>
              {booking.message && (
                <p className="text-sm text-gray-600 mt-2">
                  <strong>Message:</strong> {booking.message}
                </p>
              )}
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-medium ${
              booking.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
              booking.status === 'CONFIRMED' ? 'bg-green-100 text-green-800' :
              booking.status === 'CANCELLED' ? 'bg-red-100 text-red-800' :
              'bg-gray-100 text-gray-800'
            }`}>
              {booking.status}
            </div>
          </div>
          {/* Booking Actions */}
          <div className="flex justify-between items-center border-t border-gray-300 pt-3">
            <div className="flex gap-4 text-sm text-gray-500">
              <div>
                <strong>Booking ID:</strong> {booking.id}
              </div>
              <div>
                <strong>Created:</strong> {new Date(booking.createdAt).toLocaleDateString()}
              </div>
            </div>
            {booking.status === 'PENDING' && (
              <button 
                onClick={() => handleCancelBooking(booking.id)}
                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors text-sm"
              >
                Cancel Booking
              </button>
            )}
          </div>
        </div>
      )))}
    </div>
  );
};

export default MyBookings;
