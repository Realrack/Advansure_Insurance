import React, {useEffect} from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {ROUTES} from './routes';
import AuthStackNavigator from './authStack';
import MainStackNavigator from './mainStack';
import {APP_MODE, useAppStore} from '../store/useAppStore';
import {View} from 'react-native';
import {ActivityIndicator} from 'react-native';
import {THEME_COLOR} from '../theme';

const Stack = createNativeStackNavigator();

const LaunchScreen = () => {
  const hydrateApp = useAppStore(s => s.hydrateApp);
  useEffect(() => {
    hydrateApp();
  }, [hydrateApp]);

  return (
    <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
      <ActivityIndicator size="large" color={THEME_COLOR} />
    </View>
  );
};

const RootStackNavigator = () => {
  const appMode = useAppStore(s => s.appMode);
  return (
    <Stack.Navigator screenOptions={{animation: 'fade', headerShown: false}}>
      {appMode === APP_MODE.LOGIN ? (
        <Stack.Screen name={ROUTES.AUTH_STACK} component={AuthStackNavigator} />
      ) : appMode === APP_MODE.APP ? (
        <Stack.Screen name={ROUTES.MAIN_STACK} component={MainStackNavigator} />
      ) : (
        <Stack.Screen name={ROUTES.LAUNCH_SCREEN} component={LaunchScreen} />
      )}
    </Stack.Navigator>
  );
};

export default RootStackNavigator;
