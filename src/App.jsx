import React from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Listing from "./pages/Listing";
import Blog from "./pages/Blog";
import Contact from "./pages/Contact";
import PropertyDetails from "./pages/PropertyDetails";
import MyBookings from "./pages/MyBookings";
import MyFavorites from "./pages/MyFavorites";
import Profile from "./pages/Profile";
import Admin from "./pages/Admin";
import AgencyReg from "./components/AgencyReg";
import { useAppContext } from "./context/AppContext";
import SideBar from "./components/owner/SideBar";
import DashBoard from "./pages/owner/DashBoard";
import ListProperty from "./pages/owner/ListProperty";
import AddProperty from "./pages/owner/AddProperty";
import ProtectedOwnerRoute from "./components/ProtectedOwnerRoute";

const App = () => {
  const location = useLocation()
  const isOwnerPath = location.pathname.includes('owner')
  const { showAgencyReg } = useAppContext();

  return (
    <main>
      {!isOwnerPath && <Header />}
      {showAgencyReg && <AgencyReg />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/listing" element={<Listing />} />
        <Route path="/listing/:id" element={<PropertyDetails />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/my-bookings" element={<MyBookings />} />
        <Route path="/my-favorites" element={<MyFavorites />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/owner" element={
          <ProtectedOwnerRoute>
            <SideBar />
          </ProtectedOwnerRoute>
        }>
          <Route index element={<DashBoard />} />
          <Route path="/owner/add-property" element={<AddProperty />} />
          <Route path="/owner/list-property" element={<ListProperty />} />
        </Route>
      </Routes>
      {!isOwnerPath && <Footer />}
    </main>
  );
};

export default App;
