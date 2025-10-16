import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  IonContent, 
  IonHeader, 
  IonPage, 
  IonTitle, 
  IonToolbar,
  IonGrid,
  IonRow,
  IonCol,
  IonItem,
  IonLabel,
  IonSelect,
  IonSelectOption,
  IonDatetime,
  IonInput,
  IonButton,
  IonAlert
} from '@ionic/react';
import { 
  locationOutline, 
  calendarOutline, 
  timeOutline,
  analyticsOutline,
  sparkles,
  personOutline
} from 'ionicons/icons';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store';
import { calculateBirthChart } from '@/store/slices/chartSlice';
import { Card, Button, Input, Loading, Modal, Navigation } from '@/components/common';
import { ChartWheel } from '@/components/chart';
import { pageTransition, slideInFromBottom, slideInFromTop } from '@/utils/animationUtils';
import { BirthData } from '@/types';
import './Chart.css';

const Chart: React.FC = () => {
  const dispatch = useDispatch();
  const { currentChart, isLoading, error } = useSelector((state: RootState) => state.chart);
  const { profiles } = useSelector((state: RootState) => state.profile);
  
  const [birthData, setBirthData] = useState<BirthData>({
    name: '',
    date: '',
    time: '',
    location: '',
    latitude: 0,
    longitude: 0,
    timezone: '',
  });
  
  const [showChartModal, setShowChartModal] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [selectedProfile, setSelectedProfile] = useState<string>('');
  const [houseSystem, setHouseSystem] = useState<string>('placidus');

  useEffect(() => {
    // Set default date to today
    const today = new Date().toISOString().split('T')[0];
    setBirthData(prev => ({ ...prev, date: today }));
  }, []);

  const handleInputChange = (field: keyof BirthData, value: string) => {
    setBirthData(prev => ({ ...prev, [field]: value }));
  };

  const handleProfileChange = (profileId: string) => {
    setSelectedProfile(profileId);
    const profile = profiles.find(p => p.id === profileId);
    if (profile) {
      setBirthData({
        name: profile.name,
        date: profile.birthDate,
        time: profile.birthTime,
        location: profile.birthLocation,
        latitude: profile.latitude,
        longitude: profile.longitude,
        timezone: profile.timezone,
      });
    }
  };

  const validateBirthData = (): boolean => {
    if (!birthData.name || !birthData.date || !birthData.time || !birthData.location) {
      setAlertMessage('Please fill in all required fields');
      setShowAlert(true);
      return false;
    }
    return true;
  };

  const handleCalculateChart = async () => {
    if (!validateBirthData()) return;
    
    try {
      await dispatch(calculateBirthChart({
        ...birthData,
        houseSystem,
      }) as any);
      setShowChartModal(true);
    } catch (error) {
      setAlertMessage('Failed to calculate birth chart. Please try again.');
      setShowAlert(true);
    }
  };

  const navigationItems = [
    { id: 'home', label: 'Home', icon: locationOutline, iconActive: locationOutline, path: '/' },
    { id: 'chart', label: 'Chart', icon: analyticsOutline, iconActive: analyticsOutline, path: '/chart' },
    { id: 'horoscope', label: 'Horoscope', icon: calendarOutline, iconActive: calendarOutline, path: '/horoscope' },
    { id: 'profile', label: 'Profile', icon: personOutline, iconActive: personOutline, path: '/profile' },
  ];

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar className="chart-header">
          <IonTitle className="chart-title">Birth Chart</IonTitle>
        </IonToolbar>
      </IonHeader>
      
      <IonContent fullscreen className="chart-content">
        <motion.div
          className="chart-container"
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={pageTransition}
        >
          {/* Birth Data Form Section */}
          <motion.section
            className="birth-data-section"
            initial="hidden"
            animate="visible"
            variants={slideInFromTop}
            transition={{ duration: 0.6 }}
          >
            <Card variant="astrology" className="birth-data-card">
              <h2 className="section-title">Birth Information</h2>
              
              {/* Profile Selection */}
              {profiles.length > 0 && (
                <div className="form-group">
                  <IonItem>
                    <IonLabel position="stacked">Select Profile</IonLabel>
                    <IonSelect
                      value={selectedProfile}
                      onSelectionChange={(e) => handleProfileChange(e.detail.value as string)}
                      placeholder="Choose a profile"
                    >
                      <IonSelectOption value="">Custom Entry</IonSelectOption>
                      {profiles.map((profile) => (
                        <IonSelectOption key={profile.id} value={profile.id}>
                          {profile.name}
                        </IonSelectOption>
                      ))}
                    </IonSelect>
                  </IonItem>
                </div>
              )}
              
              <IonGrid>
                <IonRow>
                  <IonCol size="12" sizeMd="6">
                    <div className="form-group">
                      <Input
                        label="Name"
                        placeholder="Enter your name"
                        value={birthData.name}
                        onChange={(e) => handleInputChange('name', e.detail.value!)}
                        variant="astrology"
                        icon={personOutline}
                      />
                    </div>
                  </IonCol>
                  
                  <IonCol size="12" sizeMd="6">
                    <div className="form-group">
                      <Input
                        label="Location"
                        placeholder="City, Country"
                        value={birthData.location}
                        onChange={(e) => handleInputChange('location', e.detail.value!)}
                        variant="astrology"
                        icon={locationOutline}
                      />
                    </div>
                  </IonCol>
                </IonRow>
                
                <IonRow>
                  <IonCol size="12" sizeMd="6">
                    <div className="form-group">
                      <IonItem>
                        <IonLabel position="stacked">Birth Date</IonLabel>
                        <IonDatetime
                          value={birthData.date}
                          onIonChange={(e) => handleInputChange('date', e.detail.value!)}
                          presentation="date"
                          max={new Date().toISOString()}
                        />
                      </IonItem>
                    </div>
                  </IonCol>
                  
                  <IonCol size="12" sizeMd="6">
                    <div className="form-group">
                      <IonItem>
                        <IonLabel position="stacked">Birth Time</IonLabel>
                        <IonDatetime
                          value={birthData.time}
                          onIonChange={(e) => handleInputChange('time', e.detail.value!)}
                          presentation="time"
                        />
                      </IonItem>
                    </div>
                  </IonCol>
                </IonRow>
                
                <IonRow>
                  <IonCol size="12">
                    <div className="form-group">
                      <IonItem>
                        <IonLabel position="stacked">House System</IonLabel>
                        <IonSelect
                          value={houseSystem}
                          onSelectionChange={(e) => setHouseSystem(e.detail.value as string)}
                        >
                          <IonSelectOption value="placidus">Placidus</IonSelectOption>
                          <IonSelectOption value="koch">Koch</IonSelectOption>
                          <IonSelectOption value="regiomontanus">Regiomontanus</IonSelectOption>
                          <IonSelectOption value="campanus">Campanus</IonSelectOption>
                          <IonSelectOption value="equal">Equal</IonSelectOption>
                          <IonSelectOption value="whole-sign">Whole Sign</IonSelectOption>
                        </IonSelect>
                      </IonItem>
                    </div>
                  </IonCol>
                </IonRow>
              </IonGrid>
              
              <div className="form-actions">
                <Button
                  variant="astrology"
                  size="lg"
                  onClick={handleCalculateChart}
                  loading={isLoading}
                  fullWidth
                  className="calculate-button"
                >
                  <IonIcon icon={sparkles} slot="start" />
                  Calculate Birth Chart
                </Button>
              </div>
            </Card>
          </motion.section>

          {/* Recent Charts Section */}
          {currentChart && (
            <motion.section
              className="recent-charts-section"
              initial="hidden"
              animate="visible"
              variants={slideInFromBottom}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <h2 className="section-title">Your Birth Chart</h2>
              
              <Card variant="celestial" hoverable clickable className="chart-preview-card">
                <div className="chart-preview">
                  <ChartWheel
                    data={currentChart}
                    width={300}
                    height={300}
                    interactive={false}
                    showDetails={false}
                  />
                </div>
                
                <div className="chart-info">
                  <h3 className="chart-name">{birthData.name}'s Birth Chart</h3>
                  <p className="chart-details">
                    {new Date(birthData.date).toLocaleDateString()} at {birthData.time}
                  </p>
                  <p className="chart-location">{birthData.location}</p>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowChartModal(true)}
                    className="view-details-button"
                  >
                    View Full Chart
                  </Button>
                </div>
              </Card>
            </motion.section>
          )}
        </motion.div>
      </IonContent>
      
      {/* Chart Modal */}
      <Modal
        isOpen={showChartModal}
        onClose={() => setShowChartModal(false)}
        title="Birth Chart"
        size="lg"
      >
        {currentChart ? (
          <div className="chart-modal-content">
            <ChartWheel
              data={currentChart}
              width={400}
              height={400}
              interactive={true}
              showDetails={true}
            />
          </div>
        ) : (
          <Loading type="cosmic" text="Calculating your birth chart..." />
        )}
      </Modal>
      
      {/* Alert */}
      <IonAlert
        isOpen={showAlert}
        onDidDismiss={() => setShowAlert(false)}
        header="Error"
        message={alertMessage}
        buttons={['OK']}
      />
      
      <Navigation
        items={navigationItems}
        activePath="/chart"
        variant="bottom"
      />
    </IonPage>
  );
};

export default Chart;