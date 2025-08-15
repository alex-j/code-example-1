import styles from './page.module.css';
import { BottomPanel } from '@/components/BottomPanel';

export default function Home () {
  return (
    <div className={styles.page}>
      welcome
      <BottomPanel />
    </div>
  );
}
