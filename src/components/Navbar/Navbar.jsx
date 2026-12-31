import { useTranslation } from "react-i18next";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const { t } = useTranslation();

  return (
    <nav>
      <div className={styles.logo}></div>
      <ul>
        <li>{}</li>
      </ul>
    </nav>
  )
}