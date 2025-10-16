import React from 'react';
import { motion } from 'framer-motion';
import { IonIcon } from '@ionic/react';
import { BaseComponentProps } from '@/types';
import { buttonHover } from '@/utils/animationUtils';
import './Button.css';

export interface ButtonProps extends BaseComponentProps {
  variant?: 'primary' | 'secondary' | 'tertiary' | 'outline' | 'ghost' | 'astrology' | 'zodiac';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  icon?: string;
  iconPosition?: 'leading' | 'trailing';
  fullWidth?: boolean;
  rounded?: boolean;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  type?: 'button' | 'submit' | 'reset';
  zodiacSign?: 'aries' | 'taurus' | 'gemini' | 'cancer' | 'leo' | 'virgo' | 
               'libra' | 'scorpio' | 'sagittarius' | 'capricorn' | 'aquarius' | 'pisces';
}

const Button: React.FC<ButtonProps> = ({
  className = '',
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon,
  iconPosition = 'leading',
  fullWidth = false,
  rounded = false,
  onClick,
  type = 'button',
  zodiacSign,
  children,
  testId,
}) => {
  const variantClass = `btn-${variant}`;
  const sizeClass = `btn-${size}`;
  const widthClass = fullWidth ? 'btn-full-width' : '';
  const roundedClass = rounded ? 'btn-rounded' : '';
  const loadingClass = loading ? 'btn-loading' : '';
  const zodiacClass = zodiacSign ? `btn-zodiac-${zodiacSign}` : '';
  
  const combinedClasses = [
    'btn',
    variantClass,
    sizeClass,
    widthClass,
    roundedClass,
    loadingClass,
    zodiacClass,
    className,
  ].filter(Boolean).join(' ');

  const renderIcon = () => {
    if (!icon) return null;
    
    return (
      <IonIcon
        icon={icon}
        className="btn-icon"
      />
    );
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="btn-loading-content">
          <div className="btn-spinner" />
          {children && <span>{children}</span>}
        </div>
      );
    }

    return (
      <>
        {iconPosition === 'leading' && renderIcon()}
        {children && <span>{children}</span>}
        {iconPosition === 'trailing' && renderIcon()}
      </>
    );
  };

  return (
    <motion.button
      className={combinedClasses}
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      data-testid={testId}
      whileHover={!disabled && !loading ? 'hover' : undefined}
      whileTap={!disabled && !loading ? 'tap' : undefined}
      variants={buttonHover}
    >
      {renderContent()}
    </motion.button>
  );
};

export default Button;