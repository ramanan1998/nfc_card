import type { ReactNode } from 'react';

export function Splash() {
  return (
    <div className="app center-screen">
      <div className="spinner" role="status" aria-label="Loading" />
    </div>
  );
}

export function Message({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <div className="app center-screen">
      <div className="message">
        <h1>{title}</h1>
        <p>{text}</p>
        {children && <div className="message-actions">{children}</div>}
      </div>
    </div>
  );
}
