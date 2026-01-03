import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppContext } from "../../context/AppContext";

const ListProperty = () => {
  const { user, currency, api } = useAppContext();
  const navigate = useNavigate();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // Get Properties of the Agency Owner
  const getProperties = async () => {
    try {
      setLoading(true);
      const response = await api.getOwnerProperties({ page, size: 20 });
      setProperties(response.content || []);
      setTotalPages(response.totalPages || 0);
    } catch (error) {
      console.error("Failed to fetch properties:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (propertyId, currentStatus) => {
    try {
      const newStatus = currentStatus === "AVAILABLE" ? "SOLD" : "AVAILABLE";
      await api.updatePropertyStatus(propertyId, newStatus);
      getProperties(); // Refresh list
    } catch (error) {
      console.error("Failed to update status:", error);
      alert("Failed to update property status");
    }
  };

  const handleDelete = async (propertyId) => {
    if (!confirm("Are you sure you want to delete this property?")) return;
    
    try {
      await api.deleteProperty(propertyId);
      getProperties(); // Refresh list
    } catch (error) {
      console.error("Failed to delete property:", error);
      alert("Failed to delete property");
    }
  };

  useEffect(() => {
    if (user) {
      getProperties();
    }
  }, [user, page]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[97vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-secondary"></div>
      </div>
    );
  }

  return (
    <div className="md:px-8 py-6 xl:py-8 m-1 sm:m-3 h-[97vh] overflow-y-scroll lg:w-11/12 bg-white shadow rounded-xl">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-2xl font-bold">My Properties</h3>
        <button
          onClick={() => navigate("/owner/add-property")}
          className="bg-secondary text-white px-4 py-2 rounded-lg hover:bg-secondary/80"
        >
          + Add Property
        </button>
      </div>

      {/* Properties Table */}
      <div>
        <div className="flex justify-between flex-wrap gap-2 sm:grid grid-cols-[2fr_2fr_1fr_1fr_1fr] lg:grid-cols-[0.5fr_2fr_2fr_1fr_1fr_1.5fr] px-6 py-3 bg-secondary border-b-1 border-slate-900/15 rounded-t-xl">
          <h5 className="h5 hidden lg:block">Index</h5>
          <h5 className="h5">Name</h5>
          <h5 className="h5">Address</h5>
          <h5 className="h5">Price</h5>
          <h5 className="h5">Status</h5>
          <h5 className="h5">Actions</h5>
        </div>
        <div>
          {properties.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No properties yet. Add your first property!
            </div>
          ) : (
            properties.map((property, index) => (
              <div
                key={property.id}
                className="flex justify-between items-center flex-wrap gap-2 sm:grid grid-cols-[2fr_2fr_1fr_1fr_1fr] lg:grid-cols-[0.5fr_2fr_2fr_1fr_1fr_1.5fr] px-6 py-3 bg-secondary/5 text-gray-50 medium-14 border-b-1 border-slate-900/15"
              >
                <div className="hidden lg:block">{page * 20 + index + 1}</div>
                <div className="flexStart gap-x-2 max-w-64">
                  {property.images && property.images.length > 0 && (
                    <div className="overflow-hidden rounded-lg">
                      <img
                        src={property.images[0]}
                        alt={property.title}
                        className="w-16 rounded-lg"
                      />
                    </div>
                  )}
                  <div className="line-clamp-2">{property.title}</div>
                </div>
                <div className="line-clamp-2">
                  {property.address || property.location}
                </div>
                <div>
                  {currency}
                  {property.price.toLocaleString()}
                </div>
                <div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={property.status === "AVAILABLE"}
                      onChange={() => handleToggleStatus(property.id, property.status)}
                    />
                    <div className="w-10 h-6 bg-slate-300 rounded-full peer peer-checked:bg-green-500 transition-colors duration-200" />
                    <span className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform duration-200 ease-in-out peer-checked:translate-x-4" />
                  </label>
                  <span className="ml-2 text-xs">
                    {property.status === "AVAILABLE" ? "Available" : "Sold"}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => navigate(`/listing/${property.id}`)}
                    className="bg-blue-500 text-white px-3 py-1 rounded text-xs hover:bg-blue-600"
                  >
                    View
                  </button>
                  <button
                    onClick={() => handleDelete(property.id)}
                    className="bg-red-500 text-white px-3 py-1 rounded text-xs hover:bg-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-4">
          <button
            onClick={() => setPage(p => Math.max(0, p - 1))}
            disabled={page === 0}
            className="px-4 py-2 bg-secondary text-white rounded disabled:opacity-50"
          >
            Previous
          </button>
          <span className="px-4 py-2">
            Page {page + 1} of {totalPages}
          </span>
          <button
            onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
            disabled={page === totalPages - 1}
            className="px-4 py-2 bg-secondary text-white rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default ListProperty;