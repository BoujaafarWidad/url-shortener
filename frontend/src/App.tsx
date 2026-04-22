import React, { useState } from "react";
import { UrlShortenerForm } from "./components/UrlShortenerForm/UrlShortenerForm";
import { ShortUrlResult } from "./components/ShortUrlResult/ShortUrlResult";
import { ErrorMessage } from "./components/ErrorMessage/ErrorMessage";
import "./styles/variables.css";
import styles from "./App.module.css";

interface ShortenedUrl {
  shortUrl: string;
  originalUrl: string;
}

function App() {
  const [result, setResult] = useState<ShortenedUrl | null>(null);
  const [error, setError] = useState("");

  const handleSuccess = (shortUrl: string, originalUrl: string) => {
    setResult({ shortUrl, originalUrl });
    setError("");
  };

  const handleError = (errorMessage: string) => {
    setError(errorMessage);
    if (errorMessage) {
      setResult(null);
    }
  };

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.logo}>
          <svg
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
          </svg>
          <h1>URL Shortener</h1>
        </div>
        <p className={styles.subtitle}>
          Transformez vos liens longs en URLs courtes et faciles à partager
        </p>
      </header>

      <main className={styles.main}>
        <div className={styles.card}>
          <UrlShortenerForm onSuccess={handleSuccess} onError={handleError} />
        </div>

        {error && (
          <div className={styles.resultSection}>
            <ErrorMessage message={error} />
          </div>
        )}

        {result && (
          <div className={styles.resultSection}>
            <ShortUrlResult
              shortUrl={result.shortUrl}
              originalUrl={result.originalUrl}
            />
          </div>
        )}
      </main>

      <footer className={styles.footer}>
        <p>Simple, rapide et gratuit</p>
      </footer>
    </div>
  );
}

export default App;
