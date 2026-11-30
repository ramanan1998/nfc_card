import { Route, Routes } from 'react-router-dom';
import { Message } from './components/ui';
import CardPage from './pages/Card';
import ScanPage from './pages/Scan';

export default function App() {
  return (
    <Routes>
      {/* first screen: scan a tag */}
      <Route path="/" element={<ScanPage />} />
      {/* the link written on every NFC tag */}
      <Route path="/c/:id" element={<CardPage />} />
      <Route path="*" element={<Message title="Page not found" text="This link doesn't lead anywhere." />} />
    </Routes>
  );
}
