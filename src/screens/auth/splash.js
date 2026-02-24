/* eslint-disable react-hooks/exhaustive-deps */
import React, {useEffect} from 'react';
import BaseView from '../../components/baseView';
import {useNavigation} from '@react-navigation/native';
import {ROUTES} from '../../navigation/routes';
import {appStyles} from '../../theme';
import {SPLASHIMAGE} from '../../images';
import AsyncStorage from '@react-native-async-storage/async-storage';
import FastImage from 'react-native-fast-image';

const SplashScreen = () => {
  const navigation = useNavigation();
  useEffect(() => {
    async function checkFirstTimeUser() {
      const value = await AsyncStorage.getItem('firstTimeUser');
      if (!value) {
        setTimeout(() => {
          navigation.replace(ROUTES.ONBOARDING_SCREEN);
        }, 3000);
      } else {
        setTimeout(() => {
          navigation.replace(ROUTES.ROOT_STACK);
        }, 3000);
      }
    }

    checkFirstTimeUser();
  }, []);

  return (
    <BaseView style={appStyles.centerAndWhite}>
      <FastImage
        source={SPLASHIMAGE}
        style={appStyles.splashImageStyle}
        resizeMode={FastImage.resizeMode.contain}
      />
    </BaseView>
  );
};

export default SplashScreen;
