import React, { useState } from "react";
import { urlApi } from "../../services/api";
import styles from "./UrlShortenerForm.module.css";

interface UrlShortenerFormProps {
  onSuccess: (shortUrl: string, originalUrl: string) => void;
  onError: (error: string) => void;
}

export const UrlShortenerForm: React.FC<UrlShortenerFormProps> = ({
  onSuccess,
  onError,
}) => {
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isValid, setIsValid] = useState(true);

  const validateUrl = (value: string): boolean => {
    if (!value) return true;
    try {
      const urlObj = new URL(value);
      return urlObj.protocol === "http:" || urlObj.protocol === "https:";
    } catch {
      return false;
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setUrl(value);
    setIsValid(validateUrl(value));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!url.trim()) {
      onError("Veuillez entrer une URL");
      return;
    }

    if (!validateUrl(url)) {
      onError("Veuillez entrer une URL valide (http:// ou https://)");
      return;
    }

    setIsLoading(true);
    onError("");

    try {
      const response = await urlApi.createShortUrl(url.trim());
      onSuccess(response.shortUrl, response.originalUrl);
      setUrl("");
    } catch (error: any) {
      if (error.response?.status === 429) {
        onError("Trop de requêtes. Veuillez réessayer dans une minute.");
      } else if (error.response?.data?.message) {
        onError(error.response.data.message);
      } else {
        onError("Une erreur est survenue. Veuillez réessayer.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div className={styles.inputWrapper}>
        <label htmlFor="url-input" className={styles.label}>
          Entrez votre URL longue
        </label>
        <div className={styles.inputContainer}>
          <input
            id="url-input"
            type="url"
            value={url}
            onChange={handleChange}
            placeholder="https://exemple.com/lien-tres-long-a-raccourcir"
            className={`${styles.input} ${!isValid ? styles.inputError : ""}`}
            disabled={isLoading}
            aria-invalid={!isValid}
            aria-describedby={!isValid ? "url-error" : undefined}
          />
          <button
            type="submit"
            disabled={isLoading || !url.trim()}
            className={styles.button}
          >
            {isLoading ? (
              <span className={styles.spinner} aria-hidden="true" />
            ) : (
              "Raccourcir"
            )}
          </button>
        </div>
        {!isValid && (
          <span id="url-error" className={styles.errorText} role="alert">
            Veuillez entrer une URL valide commençant par http:// ou https://
          </span>
        )}
      </div>
    </form>
  );
};
