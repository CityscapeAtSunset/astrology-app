import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { IonIcon } from '@ionic/react';
import { closeOutline } from 'ionicons/icons';
import { BaseComponentProps, ModalProps } from '@/types';
import { modalOverlay, modalContent } from '@/utils/animationUtils';
import './Modal.css';

export interface ExtendedModalProps extends ModalProps, BaseComponentProps {
  children: React.ReactNode;
  showCloseButton?: boolean;
  closeOnBackdropClick?: boolean;
  preventBodyScroll?: boolean;
  backdropClass?: string;
  contentClass?: string;
}

const Modal: React.FC<ExtendedModalProps> = ({
  isOpen,
  onClose,
  title,
  size = 'md',
  backdrop = true,
  keyboard = true,
  className = '',
  children,
  showCloseButton = true,
  closeOnBackdropClick = true,
  preventBodyScroll = true,
  backdropClass = '',
  contentClass = '',
  testId,
}) => {
  useEffect(() => {
    if (preventBodyScroll && isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen, preventBodyScroll]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && keyboard && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, keyboard, onClose]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && closeOnBackdropClick) {
      onClose();
    }
  };

  const sizeClass = `modal-${size}`;
  const combinedBackdropClass = [
    'modal-backdrop',
    backdropClass,
  ].filter(Boolean).join(' ');
  
  const combinedContentClass = [
    'modal-content',
    sizeClass,
    contentClass,
    className,
  ].filter(Boolean).join(' ');

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className={combinedBackdropClass}
          variants={modalOverlay}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={handleBackdropClick}
          data-testid={testId}
        >
          <motion.div
            className={combinedContentClass}
            variants={modalContent}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
          >
            {(title || showCloseButton) && (
              <div className="modal-header">
                {title && (
                  <h2 className="modal-title">{title}</h2>
                )}
                {showCloseButton && (
                  <button
                    className="modal-close-button"
                    onClick={onClose}
                    aria-label="Close modal"
                  >
                    <IonIcon icon={closeOutline} className="modal-close-icon" />
                  </button>
                )}
              </div>
            )}
            
            <div className="modal-body">
              {children}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  // Use portal to render modal outside of component hierarchy
  return typeof document !== 'undefined' 
    ? createPortal(modalContent, document.body)
    : null;
};

export default Modal;