import { useState, useRef, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const STYLE_ICONS = { red: '🍷', white: '🥂', rosé: '🌸', sparkling: '🍾', dessert: '🍯', unknown: '🍶' };

export default function Scan() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const navigate = useNavigate();

  const [phase, setPhase] = useState('camera'); // camera | preview | analyzing | review | saving
  const [capturedImage, setCapturedImage] = useState(null);
  const [wineData, setWineData] = useState(null);
  const [error, setError] = useState(null);
  const [cameraError, setCameraError] = useState(null);

  // Start camera
  useEffect(() => {
    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        setCameraError(
          err.name === 'NotAllowedError'
            ? 'Camera access denied. Please allow camera access and try again.'
            : 'Could not start camera: ' + err.message
        );
      }
    }
    startCamera();

    return () => {
      streamRef.current?.getTracks().forEach(t => t.stop());
    };
  }, []);

  const capture = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    setCapturedImage(dataUrl);
    setPhase('preview');
  }, []);

  const analyzeImage = useCallback(async () => {
    if (!capturedImage) return;
    setPhase('analyzing');
    setError(null);

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: capturedImage, mediaType: 'image/jpeg' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Analysis failed');
      setWineData(data.wine);
      setPhase('review');
    } catch (err) {
      setError(err.message);
      setPhase('preview');
    }
  }, [capturedImage]);

  const saveWine = useCallback(async () => {
    if (!wineData) return;
    setPhase('saving');

    try {
      const res = await fetch('/api/wines', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...wineData, imageData: capturedImage }),
      });
      const saved = await res.json();
      if (!res.ok) throw new Error(saved.error || 'Could not save wine');
      navigate(`/wine/${saved.id}`);
    } catch (err) {
      setError(err.message);
      setPhase('review');
    }
  }, [wineData, capturedImage, navigate]);

  const retake = useCallback(() => {
    setCapturedImage(null);
    setWineData(null);
    setError(null);
    setPhase('camera');
  }, []);

  if (cameraError) {
    return (
      <div className="max-w-md mx-auto text-center py-16">
        <div className="text-4xl mb-4">📷</div>
        <p className="text-red-400 mb-4">{cameraError}</p>
        <button onClick={() => window.location.reload()} className="btn-secondary">Try again</button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-2xl font-serif font-bold text-gold-400 mb-1">Scan a Bottle</h1>
      <p className="text-wine-400 text-sm mb-5">Point your camera at the wine label</p>

      {error && (
        <div className="bg-red-900/50 border border-red-700 text-red-300 rounded-lg px-4 py-3 mb-4 text-sm">
          {error}
        </div>
      )}

      {/* Camera / Preview */}
      <div className={`relative rounded-xl overflow-hidden bg-wine-900 border border-wine-800 mb-4 ${phase === 'review' ? 'hidden' : ''}`}>
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`w-full ${phase !== 'camera' ? 'hidden' : ''}`}
        />
        {capturedImage && phase !== 'camera' && (
          <img src={capturedImage} alt="Captured bottle" className="w-full" />
        )}
        {phase === 'camera' && (
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute inset-6 border-2 border-gold-400/40 rounded-lg" />
          </div>
        )}
      </div>

      <canvas ref={canvasRef} className="hidden" />

      {/* Controls */}
      {phase === 'camera' && (
        <div className="text-center">
          <button
            onClick={capture}
            className="w-16 h-16 rounded-full bg-wine-600 hover:bg-wine-500 border-4 border-wine-300 transition-colors flex items-center justify-center text-2xl mx-auto"
            aria-label="Capture photo"
          >
            📷
          </button>
          <p className="text-wine-400 text-xs mt-2">Tap to capture</p>
        </div>
      )}

      {phase === 'preview' && (
        <div className="flex gap-3">
          <button onClick={retake} className="btn-secondary flex-1">Retake</button>
          <button onClick={analyzeImage} className="btn-primary flex-1">Analyse Bottle</button>
        </div>
      )}

      {phase === 'analyzing' && (
        <div className="text-center py-8">
          <div className="text-4xl mb-3 animate-spin">🔍</div>
          <p className="text-wine-300 font-medium">Identifying your wine...</p>
          <p className="text-wine-500 text-sm mt-1">Claude is reading the label</p>
        </div>
      )}

      {phase === 'saving' && (
        <div className="text-center py-8">
          <div className="text-4xl mb-3">💾</div>
          <p className="text-wine-300 font-medium">Saving to your collection...</p>
        </div>
      )}

      {/* Review panel */}
      {phase === 'review' && wineData && (
        <ReviewPanel
          wine={wineData}
          image={capturedImage}
          onSave={saveWine}
          onRetake={retake}
        />
      )}
    </div>
  );
}

function ReviewPanel({ wine, image, onSave, onRetake }) {
  const icon = STYLE_ICONS[wine.style] || '🍶';

  return (
    <div className="space-y-4">
      <div className="card p-4 flex gap-4">
        {image && (
          <img src={image} alt="bottle" className="w-20 h-28 object-cover rounded-lg flex-shrink-0" />
        )}
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span>{icon}</span>
            <span className="badge bg-wine-800 text-wine-300 capitalize">{wine.style}</span>
          </div>
          <h2 className="font-serif font-bold text-wine-100 text-lg leading-tight">{wine.name}</h2>
          {wine.producer && <p className="text-wine-400 text-sm">{wine.producer}</p>}
          <div className="flex gap-3 mt-1 text-xs text-wine-400">
            {wine.vintage && <span>🗓 {wine.vintage}</span>}
            {wine.region && <span>📍 {wine.region}</span>}
          </div>
        </div>
      </div>

      {wine.grapeVariety && (
        <div className="card p-3">
          <p className="text-wine-400 text-xs uppercase tracking-wider mb-1">Grape</p>
          <p className="text-wine-200 text-sm">{wine.grapeVariety}</p>
        </div>
      )}

      {wine.tastingNotes && (
        <div className="card p-3">
          <p className="text-wine-400 text-xs uppercase tracking-wider mb-1">What it tastes like</p>
          <p className="text-wine-200 text-sm leading-relaxed">{wine.tastingNotes}</p>
        </div>
      )}

      {wine.foodPairings?.length > 0 && (
        <div className="card p-3">
          <p className="text-wine-400 text-xs uppercase tracking-wider mb-2">Goes well with</p>
          <div className="flex flex-wrap gap-2 mb-2">
            {wine.foodPairings.map((food, i) => (
              <span key={i} className="bg-wine-800 text-wine-200 text-xs px-2 py-1 rounded-full">{food}</span>
            ))}
          </div>
          {wine.pairingExplanation && (
            <p className="text-wine-400 text-xs italic">{wine.pairingExplanation}</p>
          )}
        </div>
      )}

      {wine.beginnerTip && (
        <div className="bg-gold-400/10 border border-gold-400/30 rounded-xl p-3">
          <p className="text-gold-400 text-xs uppercase tracking-wider mb-1">💡 Tip for you</p>
          <p className="text-wine-200 text-sm">{wine.beginnerTip}</p>
        </div>
      )}

      <div className="flex gap-3 pt-2">
        <button onClick={onRetake} className="btn-secondary flex-1">Retake</button>
        <button onClick={onSave} className="btn-primary flex-1">Add to Collection</button>
      </div>
    </div>
  );
}
