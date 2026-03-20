import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import WineCard from '../components/WineCard.jsx';

const FILTERS = ['all', 'red', 'white', 'rosé', 'sparkling', 'dessert'];

export default function Collection() {
  const [wines, setWines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/api/wines')
      .then(r => r.json())
      .then(data => { setWines(data); setLoading(false); })
      .catch(() => { setError('Could not load wines'); setLoading(false); });
  }, []);

  const filtered = filter === 'all' ? wines : wines.filter(w => w.style === filter);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-wine-400">
        Loading your collection...
      </div>
    );
  }

  if (error) {
    return <div className="text-red-400 text-center py-12">{error}</div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-serif font-bold text-gold-400">My Collection</h1>
          <p className="text-wine-400 text-sm mt-0.5">{wines.length} bottle{wines.length !== 1 ? 's' : ''}</p>
        </div>
        <Link to="/scan" className="btn-primary text-sm flex items-center gap-2">
          <span>📷</span> Add Wine
        </Link>
      </div>

      {wines.length > 0 && (
        <div className="flex gap-2 mb-6 flex-wrap">
          {FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors capitalize ${
                filter === f
                  ? 'bg-wine-600 border-wine-500 text-white'
                  : 'border-wine-700 text-wine-400 hover:border-wine-500 hover:text-wine-200'
              }`}
            >
              {f === 'all' ? `All (${wines.length})` : f}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 && wines.length === 0 ? (
        <EmptyState />
      ) : filtered.length === 0 ? (
        <p className="text-wine-400 text-center py-12">No {filter} wines in your collection yet.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {filtered.map(wine => <WineCard key={wine.id} wine={wine} />)}
        </div>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-20">
      <div className="text-6xl mb-4">🍷</div>
      <h2 className="text-xl font-serif text-wine-200 mb-2">Your cellar is empty</h2>
      <p className="text-wine-400 mb-6 max-w-xs mx-auto">
        Got a bottle from a friend? Scan the label to add it to your collection.
      </p>
      <Link to="/scan" className="btn-primary inline-flex items-center gap-2">
        <span>📷</span> Scan Your First Bottle
      </Link>
    </div>
  );
}
