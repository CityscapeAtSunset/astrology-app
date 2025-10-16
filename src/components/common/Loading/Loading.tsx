import React from 'react';
import { motion } from 'framer-motion';
import { IonSpinner } from '@ionic/react';
import { BaseComponentProps } from '@/types';
import { spinner, pulse } from '@/utils/animationUtils';
import './Loading.css';

export interface LoadingProps extends BaseComponentProps {
  size?: 'sm' | 'md' | 'lg';
  type?: 'spinner' | 'dots' | 'pulse' | 'cosmic';
  text?: string;
  overlay?: boolean;
  translucent?: boolean;
}

const Loading: React.FC<LoadingProps> = ({
  className = '',
  size = 'md',
  type = 'spinner',
  text,
  overlay = false,
  translucent = false,
  testId,
}) => {
  const sizeClass = `loading-${size}`;
  const typeClass = `loading-${type}`;
  const overlayClass = overlay ? 'loading-overlay' : '';
  const translucentClass = translucent ? 'loading-translucent' : '';
  
  const combinedClasses = [
    'loading-container',
    sizeClass,
    typeClass,
    overlayClass,
    translucentClass,
    className,
  ].filter(Boolean).join(' ');

  const renderLoadingContent = () => {
    switch (type) {
      case 'spinner':
        return (
          <motion.div
            className="loading-spinner-wrapper"
            variants={spinner}
            initial="hidden"
            animate="visible"
          >
            <IonSpinner className="loading-spinner" />
          </motion.div>
        );
      
      case 'dots':
        return (
          <div className="loading-dots">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="loading-dot"
                variants={pulse}
                initial="hidden"
                animate="visible"
                transition={{ delay: i * 0.2 }}
              />
            ))}
          </div>
        );
      
      case 'pulse':
        return (
          <motion.div
            className="loading-pulse"
            variants={pulse}
            initial="hidden"
            animate="visible"
          />
        );
      
      case 'cosmic':
        return (
          <div className="loading-cosmic">
            <motion.div
              className="cosmic-orbit cosmic-orbit-1"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 8, ease: 'linear' }}
            >
              <div className="cosmic-planet cosmic-planet-1" />
            </motion.div>
            <motion.div
              className="cosmic-orbit cosmic-orbit-2"
              animate={{ rotate: -360 }}
              transition={{ repeat: Infinity, duration: 12, ease: 'linear' }}
            >
              <div className="cosmic-planet cosmic-planet-2" />
            </motion.div>
            <motion.div
              className="cosmic-orbit cosmic-orbit-3"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 16, ease: 'linear' }}
            >
              <div className="cosmic-planet cosmic-planet-3" />
            </motion.div>
            <div className="cosmic-sun" />
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className={combinedClasses} data-testid={testId}>
      {renderLoadingContent()}
      {text && <div className="loading-text">{text}</div>}
    </div>
  );
};

export default Loading;