import styles from "./PageSectionLinks.module.css";

export default function PageSectionLinks({ sections }: { sections: readonly { id: string; label: string }[] }) {
  return (
    <nav aria-label="On this page" className={styles.index}>
      <span className={styles.label} aria-hidden="true">On this page</span>
      <ul>{sections.map(({ id, label }) => <li key={id}><a href={"#" + id}>{label}</a></li>)}</ul>
    </nav>
  );
}
