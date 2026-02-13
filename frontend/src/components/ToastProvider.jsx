import React, { createContext, useCallback, useMemo, useState } from 'react';

export const ToastContext = createContext(null);

const DEFAULT_DURATION = 3000;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const notify = useCallback((message, type = 'success', duration = DEFAULT_DURATION) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => removeToast(id), duration);
  }, [removeToast]);

  const value = useMemo(() => ({ notify }), [notify]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-container position-fixed top-0 end-0 p-4">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast-item toast-${toast.type} shadow-sm mb-3`}>
            <div className="d-flex align-items-center justify-content-between">
              <span>{toast.message}</span>
              <button type="button" className="btn-close btn-close-white ms-3" onClick={() => removeToast(toast.id)}></button>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
