import React from 'react';
import {View} from 'react-native';
import {StyleSheet} from 'react-native';
import {SPLASHIMAGE} from '../images';
import {WHITE, appStyles} from '../theme';
import FastImage from 'react-native-fast-image';

const MyAppLogo = () => {
  return (
    <View style={styles.logoContainer}>
      <FastImage source={SPLASHIMAGE} style={styles.imgSpecs} resizeMode='contain' />
    </View>
  );
};

const styles = StyleSheet.create({
  logoContainer: {
    ...appStyles.center,
    ...appStyles.shadow,
    backgroundColor: WHITE,
    borderBottomEndRadius: 35,
    borderBottomStartRadius: 35,
  },
  imgSpecs: {
    width: 220,
    height: 80,
  },
});

export default MyAppLogo;
