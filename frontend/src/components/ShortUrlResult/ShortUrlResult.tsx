import React, { useState } from "react";
import styles from "./ShortUrlResult.module.css";

interface ShortUrlResultProps {
  shortUrl: string;
  originalUrl: string;
}

export const ShortUrlResult: React.FC<ShortUrlResultProps> = ({
  shortUrl,
  originalUrl,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const handleOpen = () => {
    window.open(shortUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className={styles.container}>
      <div className={styles.successIcon} aria-hidden="true">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      </div>

      <h3 className={styles.title}>URL raccourcie avec succès !</h3>

      <div className={styles.originalUrl} title={originalUrl}>
        <span className={styles.label}>Original : </span>
        {originalUrl.length > 60
          ? originalUrl.substring(0, 60) + "..."
          : originalUrl}
      </div>

      <div className={styles.resultBox}>
        <div className={styles.shortUrl} title={shortUrl}>
          {shortUrl}
        </div>

        <div className={styles.actions}>
          <button
            onClick={handleCopy}
            className={`${styles.button} ${copied ? styles.buttonSuccess : ""}`}
            aria-label="Copier l'URL courte"
          >
            {copied ? (
              <>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                Copié !
              </>
            ) : (
              <>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                Copier
              </>
            )}
          </button>

          <button
            onClick={handleOpen}
            className={styles.buttonSecondary}
            aria-label="Ouvrir l'URL courte"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              <polyline points="15 3 21 3 21 9" />
              <line x1="10" y1="14" x2="21" y2="3" />
            </svg>
            Ouvrir
          </button>
        </div>
      </div>
    </div>
  );
};
