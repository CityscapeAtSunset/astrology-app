import React, { useEffect } from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { IonApp, IonRouterOutlet, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { Provider } from 'react-redux';
import { store } from './store';
import { ThemeProvider } from './components/common';
import { initAndroidFeatures, isAndroid } from './utils/androidUtils';

/* Core CSS required for Ionic components to work properly */
import '@ionic/react/css/core.css';

/* Basic CSS for apps built with Ionic */
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

/* Optional CSS utils that can be commented out */
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

/* Theme variables */
import './styles/index.css';

// Import pages
import Home from './pages/Home';
import Chart from './pages/Chart';
import Horoscope from './pages/Horoscope';
import Profile from './pages/Profile';
import Settings from './pages/Settings';

setupIonicReact();

const App: React.FC = () => {
  useEffect(() => {
    // Initialize Android-specific features
    if (isAndroid()) {
      initAndroidFeatures();
    }
  }, []);

  return (
    <Provider store={store}>
      <ThemeProvider>
        <IonApp className="mystical-theme">
          <IonReactRouter>
            <IonRouterOutlet>
              <Router>
                {/* Routes will be defined here in the future */}
                <Home path="/" exact />
                <Chart path="/chart" exact />
                <Horoscope path="/horoscope" exact />
                <Profile path="/profile" exact />
                <Settings path="/settings" exact />
              </Router>
            </IonRouterOutlet>
          </IonReactRouter>
        </IonApp>
      </ThemeProvider>
    </Provider>
  );
};

export default App;