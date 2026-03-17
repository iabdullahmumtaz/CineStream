import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Watch from './pages/Watch';
import Browse from './pages/Browse';
import Upload from './pages/Upload';
import TitleDetail from './pages/TitleDetail';
import Login from './pages/Login';
import './App.css';

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/browse" element={<Browse />} />
        <Route path="/watch/:id" element={<Watch />} />
        <Route path="/upload" element={<Upload />} />
        <Route path="/title/:id" element={<TitleDetail />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </>
  );
}
