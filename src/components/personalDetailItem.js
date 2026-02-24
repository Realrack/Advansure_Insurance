import React from 'react';
import {StyleSheet, View} from 'react-native';
import Text from './customText';
import {
  PRIMARY,
  PRIMARY_BOLD,
  PRIMARY_MEDIUM,
  TEXT_COLOR_SECONDARY,
} from '../theme';

export const PersonalDetailItem = ({title, value, valueColor, titleColor}) => {
  return value ? (
    <View style={styles.container}>
      <Text style={[styles.titleText, titleColor && {color: titleColor}]}>
        {title}
      </Text>
      <Text style={[styles.valueText(valueColor)]}>{value}</Text>
    </View>
  ) : null;
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flex: 1,
    marginBottom: 5,
  },
  titleText: {
    textAlign: 'left',
    fontFamily: PRIMARY_MEDIUM,
    alignSelf: 'flex-start',
    fontSize: 14,
    color: TEXT_COLOR_SECONDARY,
  },
  valueText: valueColor => ({
    textAlign: 'right',
    fontFamily: PRIMARY_BOLD,
    flex: 1,
    color: valueColor ?? PRIMARY,
    fontSize: 14,
  }),
});
