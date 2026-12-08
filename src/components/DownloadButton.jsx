import { useState } from 'react';
import charmDownloadIcon from '../Ui assets/charm_download.png';

// Resolve src/Ui assets/resume.pdf safely so Vite builds cleanly even if the PDF has not been added yet
const resumeModules = import.meta.glob('../Ui assets/resume.pdf', {
  eager: true,
  query: '?url',
  import: 'default',
});
const resumeUrl = Object.values(resumeModules)[0] || null;

/**
 * Pill-shaped resume download link centered on the stage.
 * Triggers the parent blob burst immediately without delaying the native download.
 */
export default function DownloadButton({ onDownload }) {
  const [missingNotice, setMissingNotice] = useState(false);

  const handleClick = (event) => {
    onDownload?.();

    if (!resumeUrl) {
      event.preventDefault();
      setMissingNotice(true);
    }
  };

  return (
    <div className="button-stage">
      <a
        href={resumeUrl ?? '#resume-missing'}
        download={resumeUrl ? 'resume.pdf' : undefined}
        className="download-pill"
        onClick={handleClick}
        aria-label="Download Resume as PDF"
      >
        <img
          src={charmDownloadIcon}
          alt=""
          className="download-pill__icon"
          aria-hidden="true"
          draggable={false}
        />
        <span className="download-pill__text">Download Resume</span>
      </a>

      {missingNotice && (
        <p className="missing-notice" role="status">
          Missing <code>src/Ui assets/resume.pdf</code> — add your PDF to enable downloading.
        </p>
      )}
    </div>
  );
}
