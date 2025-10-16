import React from 'react';
import { motion } from 'framer-motion';
import { BaseComponentProps } from '@/types';
import './Card.css';

export interface CardProps extends BaseComponentProps {
  variant?: 'default' | 'astrology' | 'zodiac' | 'celestial' | 'golden';
  size?: 'sm' | 'md' | 'lg';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  shadow?: 'none' | 'sm' | 'md' | 'lg';
  hoverable?: boolean;
  clickable?: boolean;
  selected?: boolean;
  border?: boolean;
  zodiacSign?: 'aries' | 'taurus' | 'gemini' | 'cancer' | 'leo' | 'virgo' | 
               'libra' | 'scorpio' | 'sagittarius' | 'capricorn' | 'aquarius' | 'pisces';
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
}

const Card: React.FC<CardProps> = ({
  className = '',
  variant = 'default',
  size = 'md',
  padding = 'md',
  shadow = 'md',
  hoverable = false,
  clickable = false,
  selected = false,
  border = true,
  zodiacSign,
  children,
  onClick,
  testId,
}) => {
  const variantClass = `card-${variant}`;
  const sizeClass = `card-${size}`;
  const paddingClass = padding !== 'none' ? `card-padding-${padding}` : '';
  const shadowClass = shadow !== 'none' ? `card-shadow-${shadow}` : '';
  const hoverableClass = hoverable ? 'card-hoverable' : '';
  const clickableClass = clickable ? 'card-clickable' : '';
  const selectedClass = selected ? 'card-selected' : '';
  const borderClass = border ? 'card-border' : '';
  const zodiacClass = zodiacSign ? `card-zodiac-${zodiacSign}` : '';
  
  const combinedClasses = [
    'card',
    variantClass,
    sizeClass,
    paddingClass,
    shadowClass,
    hoverableClass,
    clickableClass,
    selectedClass,
    borderClass,
    zodiacClass,
    className,
  ].filter(Boolean).join(' ');

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (clickable && onClick) {
      onClick(e);
    }
  };

  return (
    <motion.div
      className={combinedClasses}
      onClick={handleClick}
      data-testid={testId}
      whileHover={hoverable || clickable ? { y: -4 } : undefined}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
    >
      {children}
    </motion.div>
  );
};

export default Card;