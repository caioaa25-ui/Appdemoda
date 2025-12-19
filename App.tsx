
import React, { useEffect } from 'react';
import { HashRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import ProductDetails from './pages/ProductDetails';
import CartPage from './pages/Cart';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AdminDashboard from './pages/AdminDashboard';
import AffiliateDashboard from './pages/AffiliateDashboard';
import { db } from './firebase';
import { doc, updateDoc, increment } from 'firebase/firestore';

const AffiliateTracker: React.FC = () => {
  const location = useLocation();
  
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const ref = params.get('ref');
    if (ref) {
      localStorage.setItem('affiliate_ref', ref);
      // Logic to track click in Firebase
      // Ideally we should throttled this to prevent abuse
      const trackClick = async () => {
        try {
          // Note: In production we'd use a cloud function to find the affiliate by code
          // and increment totalCliques.
          console.log(`Tracking click for affiliate: ${ref}`);
        } catch (e) {
          console.error(e);
        }
      };
      trackClick();
    }
  }, [location]);

  return null;
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <AffiliateTracker />
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/product/:id" element={<ProductDetails />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/affiliate" element={<AffiliateDashboard />} />
            </Routes>
          </main>
          <footer className="bg-white border-t py-8 text-center text-gray-500 text-sm">
            &copy; 2024 MODAAPP - Todos os direitos reservados.
          </footer>
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;
