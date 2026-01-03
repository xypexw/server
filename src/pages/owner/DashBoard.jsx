import React, { useEffect, useState } from "react";
import { useAppContext } from "../../context/AppContext";
import { assets } from "../../assets/data";
import { useApi } from "../../services/api";

const DashBoard = () => {
  const { user, currency, userRole } = useAppContext();
  const api = useApi();
  const [dashboardData, setDashboardData] = useState({
    totalProperties: 0,
    availableProperties: 0,
    soldProperties: 0,
    totalBookings: 0,
    pendingBookings: 0,
    confirmedBookings: 0,
    totalViews: 0,
    totalFavorites: 0,
  });
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingsPage, setBookingsPage] = useState(0);
  const [totalBookingsPages, setTotalBookingsPages] = useState(0);
  const [totalBookingsElements, setTotalBookingsElements] = useState(0);

  const getDashboardData = async () => {
    try {
      setLoading(true);
      const [dashboard, bookingsRes] = await Promise.all([
        api.getOwnerDashboard(),
        api.getOwnerBookings({ page: bookingsPage, size: 20 }),
      ]);
      console.log("Dashboard Data:", dashboard);
      console.log("Bookings Response:", bookingsRes);
      console.log("Bookings Array:", bookingsRes.content || []);
      setDashboardData(dashboard);
      setTotalBookingsPages(bookingsRes.totalPages || 0);
      setTotalBookingsElements(bookingsRes.totalElements || 0);
      
      // Sort bookings by status: PENDING first, CANCELLED last
      const statusOrder = { PENDING: 1, CONFIRMED: 2, COMPLETED: 3, CANCELLED: 4 };
      const sortedBookings = (bookingsRes.content || []).sort((a, b) => {
        return (statusOrder[a.status] || 99) - (statusOrder[b.status] || 99);
      });
      
      setBookings(sortedBookings);
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
      console.error("Error details:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log("=== Dashboard Debug Info ===");
    console.log("User:", user);
    console.log("User Role:", userRole);
    console.log("Is Owner:", userRole === "AGENT" || userRole === "ADMIN");
    if (user) {
      getDashboardData();
    } else {
      console.warn("No user logged in");
    }
  }, [user, bookingsPage]);

  const handleUpdateBookingStatus = async (bookingId, status) => {
    try {
      await api.updateBookingStatus(bookingId, status);
      getDashboardData(); // Refresh data
    } catch (error) {
      console.error("Failed to update booking status:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[97vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-secondary"></div>
      </div>
    );
  }

  return (
    <div className="md:px-8 py-6 xl:py-8 m-1 sm:m-3 h-[97vh] overflow-y-scroll lg:w-11/12 bg-white shadow rounded-xl">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="flexStart gap-7 p-5 bg-[#fff4d2] lg:min-w-56 rounded-xl">
          <img src={assets.house} alt="" className="hidden sm:flex w-8" />
          <div>
            <h4 className="h4">
              {dashboardData.totalProperties.toString().padStart(2, "0")}
            </h4>
            <h5 className="h5 text-secondary">Total Properties</h5>
          </div>
        </div>

        <div className="flexStart gap-7 p-5 bg-[#d1e8ff] lg:min-w-56 rounded-xl">
          <img src={assets.dollar} alt="" className="hidden sm:flex w-8" />
          <div>
            <h4 className="h4">
              {dashboardData.totalBookings.toString().padStart(2, "0")}
            </h4>
            <h5 className="h5 text-secondary">Total Bookings</h5>
          </div>
        </div>

        <div className="flexStart gap-7 p-5 bg-[#d4edda] lg:min-w-56 rounded-xl">
          <div>
            <h4 className="h4">
              {dashboardData.confirmedBookings.toString().padStart(2, "0")}
            </h4>
            <h5 className="h5 text-green-600">Confirmed</h5>
          </div>
        </div>

        <div className="flexStart gap-7 p-5 bg-[#f8d7da] lg:min-w-56 rounded-xl">
          <div>
            <h4 className="h4">
              {dashboardData.pendingBookings.toString().padStart(2, "0")}
            </h4>
            <h5 className="h5 text-red-500">Pending</h5>
          </div>
        </div>
      </div>
      {/* Latest Bookings */}
      <div className="mt-4">
        <div className="flex justify-between flex-wrap gap-2 sm:grid grid-cols-[2fr_2fr_1fr_1fr] lg:grid-cols-[0.5fr_2fr_2fr_1fr_1fr] px-6 py-3 bg-secondary border-b-1 border-slate-900/15 rounded-t-xl">
          <h5 className="h5 hidden lg:block">Index</h5>
          <h5 className="h5">Property</h5>
          <h5 className="h5">Booking Date</h5>
          <h5 className="h5">Message</h5>
          <h5 className="h5">Status</h5>
        </div>
        <div>
          {bookings.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No bookings yet
            </div>
          ) : (
            bookings.map((booking, index) => (
              <div
                key={booking.id}
                className="flex justify-between items-center flex-wrap gap-2 sm:grid grid-cols-[2fr_2fr_1fr_1fr] lg:grid-cols-[0.5fr_2fr_2fr_1fr_1fr] px-6 py-3 bg-secondary/5 text-gray-50 medium-14 border-b-1 border-slate-900/15"
              >
                <div className="hidden lg:block">{index + 1}</div>
                <div className="flexStart gap-x-2 max-w-64">
                  {booking.propertyImage && (
                    <div className="overflow-hidden rounded-lg">
                      <img
                        src={booking.propertyImage}
                        alt={booking.propertyTitle}
                        className="w-16 rounded-lg"
                      />
                    </div>
                  )}
                  <div className="line-clamp-2">{booking.propertyTitle}</div>
                </div>
                <div>
                  {new Date(booking.bookingDate).toLocaleDateString()}
                </div>
                <div className="line-clamp-2">
                  {booking.message || "-"}
                </div>
                <div className="flex gap-2">
                  {booking.status === "PENDING" ? (
                    <>
                      <button 
                        onClick={() => handleUpdateBookingStatus(booking.id, "CONFIRMED")}
                        className="bg-green-400/80 text-white px-2 py-0.5 rounded-full text-xs border border-green-500/30 hover:bg-green-500"
                      >
                        Confirm
                      </button>
                      <button 
                        onClick={() => handleUpdateBookingStatus(booking.id, "CANCELLED")}
                        className="bg-red-400/80 text-white px-2 py-0.5 rounded-full text-xs border border-red-500/30 hover:bg-red-500"
                      >
                        Cancel
                      </button>
                    </>
                  ) : booking.status === "CONFIRMED" ? (
                    <>
                      <button 
                        onClick={() => handleUpdateBookingStatus(booking.id, "COMPLETED")}
                        className="bg-blue-400/80 text-white px-2 py-0.5 rounded-full text-xs border border-blue-500/30 hover:bg-blue-500"
                      >
                        Complete
                      </button>
                      <button 
                        onClick={() => handleUpdateBookingStatus(booking.id, "CANCELLED")}
                        className="bg-red-400/80 text-white px-2 py-0.5 rounded-full text-xs border border-red-500/30 hover:bg-red-500"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <span className={`${
                      booking.status === "CANCELLED" ? "bg-red-400/80 text-white" :
                      booking.status === "COMPLETED" ? "bg-blue-400/80 text-white" :
                      "bg-secondary/10 text-gray-500"
                    } px-3 py-0.5 rounded-full text-xs border`}>
                      {booking.status}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
        {/* Pagination */}
        {totalBookingsPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 bg-secondary/5">
            <div className="text-sm text-gray-600">
              Showing {bookingsPage * 20 + 1} - {Math.min((bookingsPage + 1) * 20, totalBookingsElements)} of {totalBookingsElements} bookings
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setBookingsPage(Math.max(0, bookingsPage - 1))}
                disabled={bookingsPage === 0}
                className={`px-4 py-2 rounded-lg ${
                  bookingsPage === 0
                    ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                    : "bg-secondary text-white hover:bg-secondary/80"
                }`}
              >
                Previous
              </button>
              <span className="px-4 py-2 text-sm">
                Page {bookingsPage + 1} of {totalBookingsPages}
              </span>
              <button
                onClick={() => setBookingsPage(Math.min(totalBookingsPages - 1, bookingsPage + 1))}
                disabled={bookingsPage >= totalBookingsPages - 1}
                className={`px-4 py-2 rounded-lg ${
                  bookingsPage >= totalBookingsPages - 1
                    ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                    : "bg-secondary text-white hover:bg-secondary/80"
                }`}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashBoard;
