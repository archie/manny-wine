import { Link } from 'react-router-dom';

const STYLE_COLORS = {
  red:      'bg-red-900 text-red-200',
  white:    'bg-yellow-900 text-yellow-200',
  rosé:     'bg-pink-900 text-pink-200',
  sparkling:'bg-sky-900 text-sky-200',
  dessert:  'bg-amber-900 text-amber-200',
  unknown:  'bg-wine-800 text-wine-300',
};

const STYLE_ICONS = {
  red: '🍷', white: '🥂', rosé: '🌸', sparkling: '🍾', dessert: '🍯', unknown: '🍶',
};

export default function WineCard({ wine }) {
  const styleColor = STYLE_COLORS[wine.style] || STYLE_COLORS.unknown;
  const icon = STYLE_ICONS[wine.style] || '🍶';

  return (
    <Link to={`/wine/${wine.id}`} className="card hover:border-wine-600 transition-colors group block">
      <div className="aspect-[3/4] bg-wine-800 relative overflow-hidden">
        {wine.imageData ? (
          <img
            src={wine.imageData}
            alt={wine.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl text-wine-700">
            {icon}
          </div>
        )}
        <span className={`badge absolute top-2 right-2 ${styleColor}`}>
          {wine.style || 'unknown'}
        </span>
      </div>
      <div className="p-3">
        <h3 className="font-serif font-semibold text-wine-100 text-sm leading-snug line-clamp-2">
          {wine.name}
        </h3>
        {wine.producer && (
          <p className="text-wine-400 text-xs mt-0.5 truncate">{wine.producer}</p>
        )}
        <div className="flex items-center justify-between mt-2">
          {wine.vintage ? (
            <span className="text-gold-400 text-xs font-medium">{wine.vintage}</span>
          ) : (
            <span />
          )}
          {wine.rating && (
            <span className="text-xs text-gold-400">
              {'★'.repeat(wine.rating)}{'☆'.repeat(5 - wine.rating)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
