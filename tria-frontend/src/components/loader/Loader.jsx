import styles from './loader.module.css';

export const Loader = () => {
  return (
    <div className={styles.loaderContainer}>
      <svg className={styles.loader} viewBox="0 0 24 24">
        <circle className={styles.loader__value} cx="12" cy="12" r="10" />
        <circle className={styles.loader__value} cx="12" cy="12" r="10" />
        <circle className={styles.loader__value} cx="12" cy="12" r="10" />
        <circle className={styles.loader__value} cx="12" cy="12" r="10" />
        <circle className={styles.loader__value} cx="12" cy="12" r="10" />
        <circle className={styles.loader__value} cx="12" cy="12" r="10" />
      </svg>
    </div>
  );
};
