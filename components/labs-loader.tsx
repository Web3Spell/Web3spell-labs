import styles from './labs-loader.module.css'

export default function LabsLoader({ status = 'Opening Web3Spell Labs' }: { status?: string }) {
  return (
    <div className={styles.stage} role="status" aria-live="polite">
      <div className={styles.instrument} aria-hidden="true">
        <div className={styles.dial} />
        <div className={styles.scan} />
        <div className={styles.atom}>
          {[0, 60, 120].map(angle => (
            <div className={styles.orbit} key={angle} style={{ transform: 'rotateZ(' + angle + 'deg) rotateX(68deg)' }}>
              <div className={styles.particle} />
            </div>
          ))}
          <div className={styles.core}>W3S</div>
        </div>
      </div>
      <div className={styles.caption}>{status}<span aria-hidden="true">_</span></div>
      <div className={styles.signal} aria-hidden="true" />
    </div>
  )
}
