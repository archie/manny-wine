import { Routes, Route } from 'react-router-dom';
import NavBar from './components/NavBar.jsx';
import Collection from './pages/Collection.jsx';
import Scan from './pages/Scan.jsx';
import WineDetail from './pages/WineDetail.jsx';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <NavBar />
      <main className="flex-1 container mx-auto px-4 py-6 max-w-4xl">
        <Routes>
          <Route path="/" element={<Collection />} />
          <Route path="/scan" element={<Scan />} />
          <Route path="/wine/:id" element={<WineDetail />} />
        </Routes>
      </main>
    </div>
  );
}
