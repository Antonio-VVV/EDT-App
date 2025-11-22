import logo from './logo.svg';
import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';

import EnseignantPage from "./pages/EnseignantPage";
import SallePage from "./pages/SallePage";
import SeancePage from "./pages/SeancePage";
import EDTPage from "./pages/EDTPage";

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <div style={{padding: 20}}>
        <Routes>
          <Route path="/enseignants" element={<EnseignantPage />} />
          <Route path="/salles" element={<SallePage />} />
          <Route path="/seances" element={<SeancePage />} />
          <Route path="/edt" element={<EDTPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
