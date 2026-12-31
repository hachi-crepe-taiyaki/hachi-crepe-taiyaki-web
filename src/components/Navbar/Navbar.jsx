import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import hachiLogo from "../../assets/hachi-logo-icon.png";
import LanguageSwitcher from "../LanguageSwitcher/LanguageSwitcher";

import styles from "./Navbar.module.css";

/**
* Componente de Navbar
*/
export default function Navbar() {
  const { t } = useTranslation();

  return (
    <header className={styles.header}>
      <nav className={styles.navbar} aria-label={t("nav.ariaLabel")}>
        <Link to="/" className={styles.logoContainer}>
          <img
            src={hachiLogo}
            alt="Hachi Crepe & Taiyaki"
            className={styles.logo}
            draggable={false}
          />
          <span className={styles.title}>{t("nav.title")}</span>
        </Link>

        <ul className={styles.navList}>
          <li>
            <Link className={styles.link} to="/">
              {t("nav.home")}
            </Link>
          </li>
          <li>
            <Link className={styles.link} to="/menu">
              {t("nav.menu")}
            </Link>
          </li>
        </ul>

        <div className={styles.actions}>
          <LanguageSwitcher />
          <Link className={styles.loginButton} to="/login">
            {t("nav.login")}
          </Link>
        </div>
      </nav>
    </header>
  );
}
