import { useEffect, useRef } from 'react';

/** The browser's own dialog: it traps focus, closes on Esc and gives focus back. */
export default function Dialog({ open, onClose, title, children }) {
  const ref = useRef(null);
  useEffect(() => {
    if (open && !ref.current.open) ref.current.showModal();
    if (!open && ref.current.open) ref.current.close();
  }, [open]);

  return (
    <dialog ref={ref} aria-label={title} onClose={onClose} onMouseDown={(event) => event.target === ref.current && onClose()}>
      <div className="dialog-inside">
        <header>
          <h2>{title}</h2>
          <button className="link" onClick={onClose}>Close</button>
        </header>
        {open && children}
      </div>
    </dialog>
  );
}
