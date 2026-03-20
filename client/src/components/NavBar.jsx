import { Link, useLocation } from 'react-router-dom';

export default function NavBar() {
  const { pathname } = useLocation();

  return (
    <nav className="bg-wine-900 border-b border-wine-800 sticky top-0 z-10">
      <div className="container mx-auto px-4 max-w-4xl flex items-center justify-between h-14">
        <Link to="/" className="flex items-center gap-2 text-gold-400 font-serif font-bold text-xl">
          <span>🍷</span>
          <span>My Wine Cellar</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className={`text-sm font-medium px-3 py-1.5 rounded-lg transition-colors ${
              pathname === '/'
                ? 'bg-wine-700 text-wine-100'
                : 'text-wine-300 hover:text-wine-100'
            }`}
          >
            Collection
          </Link>
          <Link
            to="/scan"
            className={`text-sm font-medium px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
              pathname === '/scan'
                ? 'bg-wine-700 text-wine-100'
                : 'text-wine-300 hover:text-wine-100'
            }`}
          >
            <span>📷</span>
            <span>Scan Bottle</span>
          </Link>
        </div>
      </div>
    </nav>
  );
}
