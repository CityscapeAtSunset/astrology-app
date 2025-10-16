import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IonIcon, IonRouterOutlet } from '@ionic/react';
import { 
  homeOutline, 
  analyticsOutline, 
  calendarOutline, 
  personOutline, 
  settingsOutline,
  home,
  analytics,
  calendar,
  person,
  settings,
  menuOutline,
  closeOutline
} from 'ionicons/icons';
import { BaseComponentProps } from '@/types';
import { slideInFromLeft, slideInFromRight } from '@/utils/animationUtils';
import './Navigation.css';

export interface NavigationItem {
  id: string;
  label: string;
  icon: string;
  iconActive: string;
  path: string;
  badge?: number | string;
  disabled?: boolean;
}

export interface NavigationProps extends BaseComponentProps {
  items: NavigationItem[];
  activePath?: string;
  variant?: 'bottom' | 'side' | 'top';
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onItemClick?: (item: NavigationItem) => void;
}

const Navigation: React.FC<NavigationProps> = ({
  className = '',
  items,
  activePath,
  variant = 'bottom',
  collapsed = false,
  onToggleCollapse,
  onItemClick,
  testId,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleItemClick = (item: NavigationItem) => {
    if (item.disabled) return;
    
    onItemClick?.(item);
    
    // Close mobile menu if open
    if (variant === 'side' && isMenuOpen) {
      setIsMenuOpen(false);
    }
  };

  const handleToggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
    onToggleCollapse?.();
  };

  const variantClass = `nav-${variant}`;
  const collapsedClass = collapsed ? 'nav-collapsed' : '';
  const menuOpenClass = isMenuOpen ? 'nav-menu-open' : '';
  
  const combinedClasses = [
    'navigation',
    variantClass,
    collapsedClass,
    menuOpenClass,
    className,
  ].filter(Boolean).join(' ');

  const renderNavigationItems = () => (
    items.map((item) => {
      const isActive = activePath === item.path;
      const itemClass = [
        'nav-item',
        isActive ? 'nav-item-active' : '',
        item.disabled ? 'nav-item-disabled' : '',
      ].filter(Boolean).join(' ');

      return (
        <motion.div
          key={item.id}
          className={itemClass}
          onClick={() => handleItemClick(item)}
          whileHover={!item.disabled ? { scale: 1.05 } : undefined}
          whileTap={!item.disabled ? { scale: 0.95 } : undefined}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        >
          <IonIcon
            icon={isActive ? item.iconActive : item.icon}
            className="nav-icon"
          />
          {!collapsed && (
            <span className="nav-label">{item.label}</span>
          )}
          {item.badge && (
            <span className="nav-badge">{item.badge}</span>
          )}
        </motion.div>
      );
    })
  );

  const renderBottomNavigation = () => (
    <div className={combinedClasses} data-testid={testId}>
      <div className="nav-container">
        {renderNavigationItems()}
      </div>
    </div>
  );

  const renderTopNavigation = () => (
    <div className={combinedClasses} data-testid={testId}>
      <div className="nav-container">
        <div className="nav-brand">
          <h1 className="nav-title">Astrology</h1>
        </div>
        <div className="nav-items">
          {renderNavigationItems()}
        </div>
        <button 
          className="nav-menu-toggle"
          onClick={handleToggleMenu}
          aria-label="Toggle menu"
        >
          <IonIcon icon={isMenuOpen ? closeOutline : menuOutline} />
        </button>
      </div>
    </div>
  );

  const renderSideNavigation = () => (
    <>
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            className="nav-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleToggleMenu}
          />
        )}
      </AnimatePresence>
      
      <motion.div
        className={combinedClasses}
        data-testid={testId}
        initial={variant === 'side' ? false : { x: -300 }}
        animate={variant === 'side' ? {} : { x: 0 }}
        exit={variant === 'side' ? false : { x: -300 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        <div className="nav-header">
          <h2 className="nav-title">Astrology</h2>
          <button 
            className="nav-close"
            onClick={handleToggleMenu}
            aria-label="Close menu"
          >
            <IonIcon icon={closeOutline} />
          </button>
        </div>
        
        <div className="nav-items">
          {renderNavigationItems()}
        </div>
      </motion.div>
    </>
  );

  switch (variant) {
    case 'bottom':
      return renderBottomNavigation();
    case 'top':
      return renderTopNavigation();
    case 'side':
      return renderSideNavigation();
    default:
      return renderBottomNavigation();
  }
};

export default Navigation;