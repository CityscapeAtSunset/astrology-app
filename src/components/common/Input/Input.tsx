import React, { useState, forwardRef } from 'react';
import { motion } from 'framer-motion';
import { IonIcon } from '@ionic/react';
import { eyeOutline, eyeOffOutline } from 'ionicons/icons';
import { BaseComponentProps, ValidationResult } from '@/types';
import './Input.css';

export interface InputProps extends BaseComponentProps {
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'date' | 'time' | 'datetime-local';
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  disabled?: boolean;
  required?: boolean;
  readonly?: boolean;
  maxLength?: number;
  minLength?: number;
  min?: number | string;
  max?: number | string;
  step?: number | string;
  pattern?: string;
  autoComplete?: string;
  autoFocus?: boolean;
  label?: string;
  helperText?: string;
  errorText?: string;
  validation?: ValidationResult;
  showPasswordToggle?: boolean;
  icon?: string;
  iconPosition?: 'leading' | 'trailing';
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'astrology' | 'zodiac';
  zodiacSign?: 'aries' | 'taurus' | 'gemini' | 'cancer' | 'leo' | 'virgo' | 
               'libra' | 'scorpio' | 'sagittarius' | 'capricorn' | 'aquarius' | 'pisces';
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onFocus?: (e: React.FocusEvent<HTMLInputElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  onKeyPress?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
}

const Input = forwardRef<HTMLInputElement, InputProps>(({
  className = '',
  type = 'text',
  placeholder,
  value,
  defaultValue,
  disabled = false,
  required = false,
  readonly = false,
  maxLength,
  minLength,
  min,
  max,
  step,
  pattern,
  autoComplete,
  autoFocus = false,
  label,
  helperText,
  errorText,
  validation,
  showPasswordToggle = false,
  icon,
  iconPosition = 'leading',
  size = 'md',
  variant = 'default',
  zodiacSign,
  onChange,
  onFocus,
  onBlur,
  onKeyPress,
  testId,
}, ref) => {
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const hasError = errorText || (validation && !validation.isValid);
  const errorMessage = errorText || (validation && validation.errors.map(e => e.message).join(', '));

  const inputType = type === 'password' && showPassword ? 'text' : type;
  const shouldShowPasswordToggle = type === 'password' && showPasswordToggle;
  const hasIcon = icon || shouldShowPasswordToggle;

  const sizeClass = `input-${size}`;
  const variantClass = `input-${variant}`;
  const errorClass = hasError ? 'input-error' : '';
  const focusedClass = isFocused ? 'input-focused' : '';
  const disabledClass = disabled ? 'input-disabled' : '';
  const readonlyClass = readonly ? 'input-readonly' : '';
  const zodiacClass = zodiacSign ? `input-zodiac-${zodiacSign}` : '';
  const iconClass = hasIcon ? `input-${iconPosition}-icon` : '';
  
  const combinedClasses = [
    'input-wrapper',
    sizeClass,
    variantClass,
    errorClass,
    focusedClass,
    disabledClass,
    readonlyClass,
    zodiacClass,
    iconClass,
    className,
  ].filter(Boolean).join(' ');

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(false);
    onBlur?.(e);
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
    setIsPasswordVisible(!isPasswordVisible);
  };

  const renderIcon = () => {
    if (shouldShowPasswordToggle) {
      return (
        <button
          type="button"
          className="input-password-toggle"
          onClick={togglePasswordVisibility}
          disabled={disabled}
          aria-label={isPasswordVisible ? 'Hide password' : 'Show password'}
        >
          <IonIcon
            icon={isPasswordVisible ? eyeOffOutline : eyeOutline}
            className="input-icon"
          />
        </button>
      );
    }

    if (icon) {
      return (
        <IonIcon
          icon={icon}
          className="input-icon"
        />
      );
    }

    return null;
  };

  return (
    <div className={combinedClasses} data-testid={testId}>
      {label && (
        <label className="input-label">
          {label}
          {required && <span className="input-required">*</span>}
        </label>
      )}
      
      <div className="input-container">
        {iconPosition === 'leading' && renderIcon()}
        
        <motion.input
          ref={ref}
          type={inputType}
          className="input-field"
          placeholder={placeholder}
          value={value}
          defaultValue={defaultValue}
          disabled={disabled}
          required={required}
          readOnly={readonly}
          maxLength={maxLength}
          minLength={minLength}
          min={min}
          max={max}
          step={step}
          pattern={pattern}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          onChange={onChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyPress={onKeyPress}
          whileFocus={{ scale: 1.01 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        />
        
        {iconPosition === 'trailing' && renderIcon()}
      </div>
      
      {(helperText || errorMessage) && (
        <div className="input-helper">
          {errorMessage ? (
            <div className="input-error-text">{errorMessage}</div>
          ) : (
            <div className="input-helper-text">{helperText}</div>
          )}
        </div>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;