import React, {useEffect} from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import SplashScreen from '../screens/auth/splash';
import RootStack from './rootStack';
import {ROUTES} from './routes';
import Onboarding from 'react-native-onboarding-swiper';
import {TouchableOpacity, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {CIRCLE, PENT, QUAD, SQUARE} from '../images';
import {PRIMARY_BOLD, PRIMARY_SEMIBOLD, WHITE} from '../theme';
import Text from '../components/customText';
import {RegisterNotificationHandler, displayNotification} from '../Firebase';
import messaging from '@react-native-firebase/messaging';
import {useAppStore} from '../store/useAppStore';
import {useSessionCheck} from '../service/useSessionCheck';
import FastImage from 'react-native-fast-image';

const Stack = createNativeStackNavigator();

const Square = ({isLight, selected}) => {
  let backgroundColor;
  if (isLight) {
    backgroundColor = selected ? 'rgba(0, 0, 0, 0.8)' : 'rgba(0, 0, 0, 0.3)';
  } else {
    backgroundColor = selected ? '#fff' : 'rgba(255, 255, 255, 0.5)';
  }
  return (
    <View
      style={{
        width: 6,
        height: 6,
        marginHorizontal: 3,
        backgroundColor,
      }}
    />
  );
};
const nextButton = ({...props}) => (
  <TouchableOpacity {...props}>
    <Text mr={20} color={WHITE} ff={PRIMARY_BOLD} fs={16}>
      Next
    </Text>
  </TouchableOpacity>
);

const doneButton = ({...props}) => (
  <TouchableOpacity {...props}>
    <Text mr={20} color={WHITE} ff={PRIMARY_BOLD} fs={16}>
      Get me In
    </Text>
  </TouchableOpacity>
);

const OnBoardingScreen = () => {
  const navigation = useNavigation();

  const setUser = async () => {
    await AsyncStorage.setItem('firstTimeUser', 'false');
    navigation.replace(ROUTES.ROOT_STACK);
  };
  const skipButton = ({...props}) => (
    <TouchableOpacity {...props} onPress={setUser}>
      <Text ml={20} color={WHITE} ff={PRIMARY_BOLD} fs={16}>
        Skip
      </Text>
    </TouchableOpacity>
  );
  return (
    <Onboarding
      DotComponent={Square}
      SkipButtonComponent={skipButton}
      NextButtonComponent={nextButton}
      DoneButtonComponent={doneButton}
      onDone={setUser}
      showSkip={true}
      pages={[
        {
          backgroundColor: '#cdb4db',
          image: (
            <FastImage
              source={SQUARE}
              style={{width: 200, height: 200}}
              resizeMode={FastImage.resizeMode.contain}
            />
          ),
          title: 'All in Right Time and Right Place',
          subtitle:
            'Now Punctuality and Attendance Counts. Not Just that, but being at Right Place ',
          titleStyles: {color: WHITE, fontFamily: PRIMARY_BOLD, fontSize: 25}, // overwrite default color
          subTitleStyles: {
            color: WHITE,
            fontFamily: PRIMARY_SEMIBOLD,
            fontSize: 18,
          },
        },
        {
          backgroundColor: '#219ebc',
          image: (
            <FastImage
              source={CIRCLE}
              style={{width: 140, height: 200}}
              resizeMode={FastImage.resizeMode.contain}
            />
          ),
          title: 'Lightning Quick Updates',
          subtitle:
            'Immediate In, Out, Away and Late Alerts along with enhanced Reporting to Supervisors',
          titleStyles: {color: WHITE, fontFamily: PRIMARY_BOLD, fontSize: 25}, // overwrite default color
          subTitleStyles: {
            color: WHITE,
            fontFamily: PRIMARY_SEMIBOLD,
            fontSize: 18,
          },
        },
        {
          backgroundColor: '#a7c957',
          image: (
            <FastImage
              source={QUAD}
              style={{width: 200, height: 140}}
              resizeMode={FastImage.resizeMode.contain}
            />
          ),
          title: 'Complete Telecalling Solution',
          subtitle:
            'Auto Dialer For Team, Assign Data, Complete Call Time Report.',
          titleStyles: {color: WHITE, fontFamily: PRIMARY_BOLD, fontSize: 25}, // overwrite default color
          subTitleStyles: {
            color: WHITE,
            fontFamily: PRIMARY_SEMIBOLD,
            fontSize: 18,
          },
        },
        {
          backgroundColor: '#76c893',
          image: (
            <FastImage
              source={PENT}
              style={{width: 200, height: 140}}
              resizeMode={FastImage.resizeMode.contain}
            />
          ),
          title: 'To Nurture Leads & Convert More Customers',
          subtitle:
            'Get all Leads, Customers & Payment Reports in One Software.',
          titleStyles: {color: WHITE, fontFamily: PRIMARY_BOLD, fontSize: 20}, // overwrite default color
          subTitleStyles: {
            color: WHITE,
            fontFamily: PRIMARY_SEMIBOLD,
            fontSize: 16,
          },
        },
      ]}
    />
  );
};

async function requestUserPermission() {
  const authStatus = await messaging().requestPermission();
  const enabled =
    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === messaging.AuthorizationStatus.PROVISIONAL;

  if (enabled) {
    return true;
  }
  return false;
}
const MainApp = () => {
  const setAuthToken = useAppStore(s => s.setAuthToken);
  const getToken = async () => {
    let token = await messaging().getToken();
    // console.log('<<<<<<<<<<<<<<<< Device Token >>>>>>>>>>>>>>>>', token);
    return token;
  };
  useEffect(() => {
    getToken().then(token => {
      setAuthToken({token: token});
    });
  }, []);

  useEffect(() => {
    RegisterNotificationHandler();
    requestUserPermission();
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      displayNotification(remoteMessage);
    });

    return unsubscribe;
  }, []);
  useSessionCheck();
  return (
    <Stack.Navigator screenOptions={{animation: 'fade', headerShown: false}}>
      <Stack.Screen name={ROUTES.SPLASH_SCREEN} component={SplashScreen} />
      <Stack.Screen name={ROUTES.ROOT_STACK} component={RootStack} />
      <Stack.Screen
        name={ROUTES.ONBOARDING_SCREEN}
        component={OnBoardingScreen}
      />
    </Stack.Navigator>
  );
};

export default MainApp;
