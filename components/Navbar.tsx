
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { auth } from '../firebase';
import { ShoppingBag, User as UserIcon, LogOut, Menu, X } from 'lucide-react';

const Navbar: React.FC = () => {
  const { profile, isAdmin, isAffiliate } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = React.useState(false);

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center">
            <Link to="/" className="text-2xl font-bold text-indigo-600 tracking-tight">
              MODA<span className="text-gray-900">APP</span>
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-gray-600 hover:text-indigo-600 transition">Início</Link>
            {isAdmin && <Link to="/admin" className="text-gray-600 hover:text-indigo-600 transition">Admin</Link>}
            {isAffiliate && <Link to="/affiliate" className="text-gray-600 hover:text-indigo-600 transition">Afiliado</Link>}
            
            <div className="flex items-center space-x-4 border-l pl-8">
              <Link to="/cart" className="relative text-gray-600 hover:text-indigo-600 transition">
                <ShoppingBag size={24} />
              </Link>
              {profile ? (
                <div className="flex items-center space-x-3">
                  <span className="text-sm font-medium text-gray-700">{profile.nome}</span>
                  <button onClick={handleLogout} className="text-gray-500 hover:text-red-600 transition">
                    <LogOut size={20} />
                  </button>
                </div>
              ) : (
                <Link to="/login" className="flex items-center space-x-2 text-indigo-600 font-semibold hover:text-indigo-700">
                  <UserIcon size={20} />
                  <span>Entrar</span>
                </Link>
              )}
            </div>
          </div>

          <div className="md:hidden flex items-center space-x-4">
            <Link to="/cart" className="text-gray-600"><ShoppingBag size={24} /></Link>
            <button onClick={() => setIsOpen(!isOpen)} className="text-gray-600">
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-b px-4 py-4 space-y-4">
          <Link to="/" onClick={() => setIsOpen(false)} className="block text-gray-600">Início</Link>
          {isAdmin && <Link to="/admin" onClick={() => setIsOpen(false)} className="block text-gray-600">Admin</Link>}
          {isAffiliate && <Link to="/affiliate" onClick={() => setIsOpen(false)} className="block text-gray-600">Afiliado</Link>}
          {profile ? (
            <button onClick={handleLogout} className="block w-full text-left text-red-600">Sair</button>
          ) : (
            <Link to="/login" onClick={() => setIsOpen(false)} className="block text-indigo-600">Entrar</Link>
          )}
        </div>
      )}
    </nav>
  );
};

// Simple Icon Fallback if lucide-react is not available
const Icon = ({ name, size = 24 }: { name: string; size?: number }) => (
  <span className="material-icons" style={{ fontSize: size }}>{name}</span>
);

export default Navbar;
