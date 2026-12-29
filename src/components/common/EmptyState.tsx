import type { ReactNode } from 'react';
import styles from './EmptyState.module.css';

interface EmptyStateProps {
  title: string;
  text: string;
  children?: ReactNode;
}

export default function EmptyState({ title, text, children }: EmptyStateProps) {
  return (
    <section className={styles.wrap}>
      <h1>{title}</h1>
      <p>{text}</p>
      {children}
    </section>
  );
}
