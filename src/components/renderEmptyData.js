import React from 'react';
import {Text} from '@rneui/themed';
import {View} from 'react-native';
import {PRIMARY_SEMIBOLD, WHITE, WINDOW_HEIGHT, WINDOW_WIDTH} from '../theme';
import {StyleSheet} from 'react-native';
import {NODATA} from '../images';
import FastImage from 'react-native-fast-image';

export const RenderEmptyData = ({myData, style, text, textColor}) => {
  if (myData?.length === 0) {
    return (
      <View style={[styles.container, style]}>
        <Text style={[styles.nodataText, {color: textColor ?? WHITE}]}>
          {text ?? 'No Data Found'}
        </Text>
        <FastImage
          source={NODATA}
          style={styles.nodataImage}
          resizeMode="contain"
        />
      </View>
    );
  } else {
    return null;
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: WINDOW_HEIGHT / 7,
  },
  nodataText: {
    color: WHITE,
    fontFamily: PRIMARY_SEMIBOLD,
    fontSize: 16,
  },
  nodataImage: {
    width: WINDOW_WIDTH / 1.5,
    height: 200,
  },
});
