// Dialog — модальное окно с состояниями

import React from 'react';
import { createPortal } from 'react-dom';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  confirmLabel?: string;
  onConfirm?: () => void;
  cancelLabel?: string;
  onCancel?: () => void;
}

export const Dialog: React.FC<DialogProps> = ({
  open,
  onClose,
  title,
  children,
  confirmLabel,
  onConfirm,
  cancelLabel,
  onCancel,
}) => {
  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-xl border border-purple-100">
        {title && (
          <div className="px-6 py-4 border-b border-purple-100">
            <h2 className="text-lg font-semibold text-purple-800">{title}</h2>
          </div>
        )}
        <div className="px-6 py-4">{children}</div>
        <div className="px-6 py-3 flex gap-2 justify-end border-t border-purple-100 bg-purple-5">
          {cancelLabel && onCancel ? (
            <button type="button" onClick={onCancel} className="px-4 py-2 text-purple-700 font-medium hover:bg-purple-100 rounded-lg">
              {cancelLabel}
            </button>
          ) : null}
          {confirmLabel && onConfirm ? (
            <button type="button" onClick={onConfirm} className="px-4 py-2 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700">
              {confirmLabel}
            </button>
          ) : null}
        </div>
      </div>
    </div>,
    document.body
  );
};
