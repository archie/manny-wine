import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';

const STYLE_ICONS = { red: '🍷', white: '🥂', rosé: '🌸', sparkling: '🍾', dessert: '🍯', unknown: '🍶' };
const FOOD_EMOJIS = ['🥩', '🐟', '🧀', '🍝', '🥗', '🍗', '🍄', '🍕', '🥘', '🫕'];

export default function WineDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [wine, setWine] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState('');
  const [rating, setRating] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetch(`/api/wines/${id}`)
      .then(r => { if (!r.ok) throw new Error('not found'); return r.json(); })
      .then(data => {
        setWine(data);
        setNotes(data.notes || '');
        setRating(data.rating || 0);
        setLoading(false);
      })
      .catch(() => { setLoading(false); });
  }, [id]);

  const saveNotes = async () => {
    setSaving(true);
    await fetch(`/api/wines/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notes, rating: rating || null }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleDelete = async () => {
    if (!confirm('Remove this wine from your collection?')) return;
    setDeleting(true);
    await fetch(`/api/wines/${id}`, { method: 'DELETE' });
    navigate('/');
  };

  if (loading) return <div className="text-wine-400 text-center py-24">Loading...</div>;
  if (!wine) return (
    <div className="text-center py-24">
      <p className="text-wine-400 mb-4">Wine not found.</p>
      <Link to="/" className="btn-secondary">Back to collection</Link>
    </div>
  );

  const icon = STYLE_ICONS[wine.style] || '🍶';

  return (
    <div className="max-w-lg mx-auto">
      <div className="flex items-center gap-2 mb-5">
        <Link to="/" className="text-wine-400 hover:text-wine-200 text-sm">&larr; Collection</Link>
      </div>

      {/* Hero */}
      <div className="card mb-4 overflow-hidden">
        {wine.imageData ? (
          <div className="relative">
            <img
              src={wine.imageData}
              alt={wine.name}
              className="w-full max-h-80 object-cover"
            />
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-wine-950/90 to-transparent p-4">
              <h1 className="font-serif font-bold text-white text-xl leading-tight">{wine.name}</h1>
              {wine.producer && <p className="text-wine-300 text-sm">{wine.producer}</p>}
            </div>
          </div>
        ) : (
          <div className="p-5 flex items-center gap-4">
            <div className="text-5xl">{icon}</div>
            <div>
              <h1 className="font-serif font-bold text-wine-100 text-xl">{wine.name}</h1>
              {wine.producer && <p className="text-wine-400 text-sm">{wine.producer}</p>}
            </div>
          </div>
        )}
      </div>

      {/* Meta */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        {[
          { label: 'Style', value: wine.style ? <span className="capitalize flex items-center gap-1">{icon} {wine.style}</span> : null },
          { label: 'Vintage', value: wine.vintage },
          { label: 'Region', value: wine.region },
          { label: 'Country', value: wine.country },
          { label: 'Grape', value: wine.grapeVariety },
        ].filter(m => m.value).map(m => (
          <div key={m.label} className="card p-3">
            <p className="text-wine-500 text-xs uppercase tracking-wider">{m.label}</p>
            <p className="text-wine-200 text-sm font-medium mt-0.5">{m.value}</p>
          </div>
        ))}
      </div>

      {/* Tasting notes */}
      {wine.tastingNotes && (
        <div className="card p-4 mb-4">
          <p className="text-wine-400 text-xs uppercase tracking-wider mb-2">What it tastes like</p>
          <p className="text-wine-200 text-sm leading-relaxed">{wine.tastingNotes}</p>
        </div>
      )}

      {/* Food pairings */}
      {wine.foodPairings?.length > 0 && (
        <div className="card p-4 mb-4">
          <p className="text-wine-400 text-xs uppercase tracking-wider mb-3">Goes well with</p>
          <div className="grid grid-cols-2 gap-2 mb-3">
            {wine.foodPairings.map((food, i) => (
              <div key={i} className="flex items-center gap-2 bg-wine-800 rounded-lg px-3 py-2">
                <span className="text-lg">{FOOD_EMOJIS[i % FOOD_EMOJIS.length]}</span>
                <span className="text-wine-200 text-sm">{food}</span>
              </div>
            ))}
          </div>
          {wine.pairingExplanation && (
            <p className="text-wine-400 text-xs italic border-t border-wine-800 pt-3">
              {wine.pairingExplanation}
            </p>
          )}
        </div>
      )}

      {/* Beginner tip */}
      {wine.beginnerTip && (
        <div className="bg-gold-400/10 border border-gold-400/30 rounded-xl p-4 mb-4">
          <p className="text-gold-400 text-xs uppercase tracking-wider mb-1">💡 Wine tip</p>
          <p className="text-wine-200 text-sm leading-relaxed">{wine.beginnerTip}</p>
        </div>
      )}

      {/* Personal notes + rating */}
      <div className="card p-4 mb-4">
        <p className="text-wine-400 text-xs uppercase tracking-wider mb-3">Your notes</p>

        <div className="flex gap-1 mb-3">
          {[1, 2, 3, 4, 5].map(n => (
            <button
              key={n}
              onClick={() => setRating(rating === n ? 0 : n)}
              className={`text-xl transition-colors ${n <= rating ? 'text-gold-400' : 'text-wine-700 hover:text-wine-500'}`}
            >
              ★
            </button>
          ))}
          {rating > 0 && <span className="text-wine-400 text-xs self-center ml-1">{rating}/5</span>}
        </div>

        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="How did it taste? Any occasion? Who gave it to you?"
          rows={3}
          className="w-full bg-wine-800 border border-wine-700 rounded-lg px-3 py-2 text-wine-200 text-sm placeholder:text-wine-600 resize-none focus:outline-none focus:border-wine-500"
        />

        <button
          onClick={saveNotes}
          disabled={saving}
          className="btn-primary w-full mt-3 text-sm"
        >
          {saving ? 'Saving...' : saved ? '✓ Saved!' : 'Save Notes'}
        </button>
      </div>

      <button
        onClick={handleDelete}
        disabled={deleting}
        className="w-full text-wine-600 hover:text-red-400 text-sm py-2 transition-colors"
      >
        {deleting ? 'Removing...' : 'Remove from collection'}
      </button>
    </div>
  );
}
