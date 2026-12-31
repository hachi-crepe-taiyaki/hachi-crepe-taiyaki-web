import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import hachiLogo from "../../assets/hachi-logo-icon.png";
import Navbar from "../../components/Navbar/Navbar";
import styles from "./NotFound.module.css";

/**
 * Exibe a tela de Página não encontrada (HTTP 404)
 */
export default function NotFound() {
  const { t } = useTranslation();

  return (
    <>
      <main className={styles.page}>
        <section className={styles.card} aria-labelledby="not-found-title">

          <img
            src={hachiLogo}
            alt="Hachi Crepe & Taiyaki"
            className={styles.logo}
            draggable={false}
          />

          <span className={styles.code} aria-hidden="true">
            404
          </span>

          <h1 id="not-found-title" className={styles.title}>
            {t("notFound.title")}
          </h1>

          <p className={styles.description}>{t("notFound.description")}</p>

          <Link to="/" className={styles.button}>
            {t("notFound.backHome")}
          </Link>

        </section>
      </main>
    </>
  );
}
