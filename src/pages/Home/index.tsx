import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/react';
import { 
  starOutline, 
  calendarOutline, 
  analyticsOutline, 
  personOutline,
  sparkles,
  moon,
  sunny
} from 'ionicons/icons';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store';
import { setTheme } from '@/store/slices/uiSlice';
import { Card, Button, Navigation } from '@/components/common';
import { pageTransition, slideInFromBottom, slideInFromTop, fadeInOut } from '@/utils/animationUtils';
import './Home.css';

const Home: React.FC = () => {
  const dispatch = useDispatch();
  const { theme } = useSelector((state: RootState) => state.ui);
  const { profiles } = useSelector((state: RootState) => state.profile);

  useEffect(() => {
    // Apply mystical theme by default
    if (theme === 'auto') {
      dispatch(setTheme('dark'));
    }
  }, [dispatch, theme]);

  const navigationItems = [
    { id: 'home', label: 'Home', icon: starOutline, iconActive: starOutline, path: '/' },
    { id: 'chart', label: 'Chart', icon: analyticsOutline, iconActive: analyticsOutline, path: '/chart' },
    { id: 'horoscope', label: 'Horoscope', icon: calendarOutline, iconActive: calendarOutline, path: '/horoscope' },
    { id: 'profile', label: 'Profile', icon: personOutline, iconActive: personOutline, path: '/profile' },
  ];

  const features = [
    {
      id: 'birth-chart',
      title: 'Birth Chart',
      description: 'Discover your cosmic blueprint with personalized birth chart analysis',
      icon: analyticsOutline,
      color: 'astrology',
      path: '/chart',
    },
    {
      id: 'daily-horoscope',
      title: 'Daily Horoscope',
      description: 'Get personalized daily insights based on your astrological profile',
      icon: calendarOutline,
      color: 'zodiac',
      path: '/horoscope',
    },
    {
      id: 'compatibility',
      title: 'Compatibility',
      description: 'Explore your cosmic connections with others through astrology',
      icon: sparkles,
      color: 'celestial',
      path: '/compatibility',
    },
    {
      id: 'transits',
      title: 'Planetary Transits',
      description: 'Track current planetary movements and their impact on your life',
      icon: moon,
      color: 'golden',
      path: '/transits',
    },
  ];

  const handleFeatureClick = (path: string) => {
    // Navigate to the feature page
    console.log(`Navigate to ${path}`);
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar className="home-header">
          <IonTitle className="home-title">Cosmic Wisdom</IonTitle>
        </IonToolbar>
      </IonHeader>
      
      <IonContent fullscreen className="home-content">
        <motion.div
          className="home-container"
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={pageTransition}
        >
          {/* Hero Section */}
          <motion.section
            className="hero-section"
            initial="hidden"
            animate="visible"
            variants={slideInFromTop}
            transition={{ duration: 0.6 }}
          >
            <div className="hero-content">
              <motion.div
                className="hero-icon-container"
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              >
                <IonIcon icon={sunny} className="hero-icon hero-sun" />
              </motion.div>
              
              <motion.h1
                className="hero-title"
                variants={fadeInOut}
                initial="hidden"
                animate="visible"
                transition={{ delay: 0.2 }}
              >
                Discover Your Cosmic Journey
              </motion.h1>
              
              <motion.p
                className="hero-subtitle"
                variants={fadeInOut}
                initial="hidden"
                animate="visible"
                transition={{ delay: 0.4 }}
              >
                Unlock the mysteries of the stars and explore your unique astrological profile
              </motion.p>
              
              <motion.div
                className="hero-buttons"
                variants={fadeInOut}
                initial="hidden"
                animate="visible"
                transition={{ delay: 0.6 }}
              >
                <Button
                  variant="astrology"
                  size="lg"
                  onClick={() => handleFeatureClick('/chart')}
                  className="hero-button-primary"
                >
                  Get Your Birth Chart
                </Button>
                
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => handleFeatureClick('/horoscope')}
                  className="hero-button-secondary"
                >
                  Daily Horoscope
                </Button>
              </motion.div>
            </div>
            
            <div className="hero-stars">
              {[...Array(20)].map((_, i) => (
                <motion.div
                  key={i}
                  className="star"
                  animate={{
                    opacity: [0.2, 1, 0.2],
                    scale: [0.8, 1.2, 0.8],
                  }}
                  transition={{
                    duration: 2 + Math.random() * 3,
                    repeat: Infinity,
                    delay: Math.random() * 2,
                  }}
                  style={{
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                    width: `${2 + Math.random() * 3}px`,
                    height: `${2 + Math.random() * 3}px`,
                  }}
                />
              ))}
            </div>
          </motion.section>

          {/* Features Section */}
          <motion.section
            className="features-section"
            initial="hidden"
            animate="visible"
            variants={slideInFromBottom}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <h2 className="section-title">Explore Your Cosmos</h2>
            
            <div className="features-grid">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.id}
                  initial="hidden"
                  animate="visible"
                  variants={slideInFromBottom}
                  transition={{ duration: 0.5, delay: 0.1 * index }}
                >
                  <Card
                    variant={feature.color as any}
                    hoverable
                    clickable
                    onClick={() => handleFeatureClick(feature.path)}
                    className="feature-card"
                  >
                    <div className="feature-icon-container">
                      <IonIcon icon={feature.icon} className="feature-icon" />
                    </div>
                    
                    <h3 className="feature-title">{feature.title}</h3>
                    
                    <p className="feature-description">{feature.description}</p>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      className="feature-button"
                    >
                      Explore
                    </Button>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* Profile Section */}
          {profiles.length > 0 && (
            <motion.section
              className="profile-section"
              initial="hidden"
              animate="visible"
              variants={slideInFromBottom}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              <h2 className="section-title">Your Astrological Profiles</h2>
              
              <div className="profile-cards">
                {profiles.slice(0, 3).map((profile, index) => (
                  <motion.div
                    key={profile.id}
                    initial="hidden"
                    animate="visible"
                    variants={slideInFromBottom}
                    transition={{ duration: 0.5, delay: 0.1 * index }}
                  >
                    <Card
                      variant="zodiac"
                      zodiacSign={profile.zodiacSign?.toLowerCase() as any}
                      hoverable
                      clickable
                      onClick={() => handleFeatureClick(`/profile/${profile.id}`)}
                      className="profile-card"
                    >
                      <div className="profile-info">
                        <h3 className="profile-name">{profile.name}</h3>
                        <p className="profile-zodiac">{profile.zodiacSign}</p>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </motion.section>
          )}
        </motion.div>
      </IonContent>
      
      <Navigation
        items={navigationItems}
        activePath="/"
        variant="bottom"
      />
    </IonPage>
  );
};

export default Home;