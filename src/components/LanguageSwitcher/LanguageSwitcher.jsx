import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import styles from "./LanguageSwitcher.module.css";

const LANGUAGES = [
  { code: "pt", label: "PT" },
  { code: "en", label: "EN" },
  { code: "ja", label: "JA" },
];

/**
* Ícone de bandeira
* @param {string} lang - Linguagem 
*/
function FlagIcon({ lang }) {

  if (lang === "en") {
    return (
      <svg className={styles.flag} viewBox="0 0 512 512" aria-hidden="true">
        <clipPath id="flag-us-clip">
          <circle cx="256" cy="256" r="256" />
        </clipPath>
        <g clipPath="url(#flag-us-clip)">
          <rect width="512" height="512" fill="#F0F0F0" />
          <g fill="#D80027">
            <rect y="0" width="512" height="39.4" />
            <rect y="78.8" width="512" height="39.4" />
            <rect y="157.5" width="512" height="39.4" />
            <rect y="236.3" width="512" height="39.4" />
            <rect y="315.1" width="512" height="39.4" />
            <rect y="393.8" width="512" height="39.4" />
            <rect y="472.6" width="512" height="39.4" />
          </g>
          <rect width="256" height="275.7" fill="#0052B4" />
          <g fill="#F0F0F0">
            <circle cx="52" cy="52" r="14" />
            <circle cx="128" cy="52" r="14" />
            <circle cx="204" cy="52" r="14" />
            <circle cx="90" cy="104" r="14" />
            <circle cx="166" cy="104" r="14" />
            <circle cx="52" cy="156" r="14" />
            <circle cx="128" cy="156" r="14" />
            <circle cx="204" cy="156" r="14" />
            <circle cx="90" cy="208" r="14" />
            <circle cx="166" cy="208" r="14" />
          </g>
        </g>
      </svg>
    );
  }

  if (lang === "ja") {
    return (
      <svg className={styles.flag} viewBox="0 0 512 512" aria-hidden="true">
        <circle cx="256" cy="256" r="256" fill="#F0F0F0" />
        <circle cx="256" cy="256" r="111.3" fill="#D80027" />
      </svg>
    );
  }

  return (
    <svg className={styles.flag} viewBox="0 0 512 512" aria-hidden="true">
      <circle fill="#6DA544" cx="256" cy="256" r="256" />
      <polygon
        fill="#FFDA44"
        points="256,100.174 467.478,256 256,411.826 44.522,256"
      />
      <circle fill="#F0F0F0" cx="256" cy="256" r="89.043" />
      <g fill="#0052B4">
        <path d="M211.478,250.435c-15.484,0-30.427,2.355-44.493,6.725c0.623,48.64,40.227,87.884,89.015,87.884c30.168,0,56.812-15.017,72.919-37.968C301.362,272.579,258.961,250.435,211.478,250.435z" />
        <path d="M343.393,273.06c1.072-5.524,1.651-11.223,1.651-17.06c0-49.178-39.866-89.043-89.043-89.043c-36.694,0-68.194,22.201-81.826,53.899c12.05-2.497,24.526-3.812,37.305-3.812C263.197,217.043,309.983,238.541,343.393,273.06z" />
      </g>
    </svg>
  );
}

/**
* Componente de troca de idioma
*/
export default function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const currentLang = (i18n.resolvedLanguage || i18n.language || "pt").split("-")[0];
  const activeLanguage =
    LANGUAGES.find((lang) => lang.code === currentLang) || LANGUAGES[0];

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleSelectLanguage = (code) => {
    i18n.changeLanguage(code);
    setIsOpen(false);
  };

  return (
    <div className={styles.dropdown} ref={dropdownRef}>
      <button
        type="button"
        className={styles.button}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label={t("nav.selectLanguage")}
      >
        <FlagIcon lang={activeLanguage.code} />
        <span>{activeLanguage.label}</span>
      </button>

      {isOpen && (
        <ul className={styles.menu} role="menu">
          {LANGUAGES.map(({ code, label }) => (
            <li key={code} role="none">
              <button
                type="button"
                role="menuitem"
                className={`${styles.option} ${code === activeLanguage.code ? styles.optionActive : ""
                  }`}
                onClick={() => handleSelectLanguage(code)}
              >
                <FlagIcon lang={code} />
                <span>{label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
