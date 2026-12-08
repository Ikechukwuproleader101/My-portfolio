import { useRef } from 'react';
import BlobField from './components/BlobField';
import DownloadButton from './components/DownloadButton';

/**
 * Single-screen "Download Resume" landing experience.
 */
export default function App() {
  const blobFieldRef = useRef(null);

  const handleDownload = () => {
    blobFieldRef.current?.triggerBurst();
  };

  return (
    <main className="page-shell">
      <BlobField ref={blobFieldRef} />
      <DownloadButton onDownload={handleDownload} />
    </main>
  );
}
