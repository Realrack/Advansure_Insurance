import {ActivityIndicator, StyleSheet} from 'react-native';
import React from 'react';
import {THEME_COLOR, WINDOW_HEIGHT, WINDOW_WIDTH} from '../theme';

const Loader = ({loading}) => {
  return loading ? (
    <ActivityIndicator
      size="large"
      color={THEME_COLOR}
      style={styles.container}
    />
  ) : null;
};

export default Loader;
const styles = StyleSheet.create({
  container: {
    width: WINDOW_WIDTH,
    height: WINDOW_HEIGHT,
    position: 'absolute',
    backgroundColor: 'rgba(256, 256, 256, 0.2)',
    zIndex: 1,
  },
});
