import React from 'react';
import {View} from 'react-native';
import {StyleSheet} from 'react-native';
import Text from './customText';
import {
  PRIMARY_MEDIUM,
  PRIMARY_REGULAR,
  TEXT_COLOR_SECONDARY,
  THEME_COLOR,
} from '../theme';

export const CardItem = ({
  placeholder,
  value,
  placeholderColor,
  valueColor,
  style,
}) => (
  <View style={[styles.cardItem, style]}>
    <Text
      style={[
        styles.placeholder,
        {color: placeholderColor ?? TEXT_COLOR_SECONDARY},
      ]}>{`${placeholder}:`}</Text>
    <Text style={[styles.value, {color: valueColor ?? THEME_COLOR}]}>
      {value}
    </Text>
  </View>
);
const styles = StyleSheet.create({
  cardItem: {
    flexDirection: 'row',
    marginVertical: 2,
    // flex: 1,
  },
  placeholder: {
    fontFamily: PRIMARY_REGULAR,
  },
  value: {
    fontFamily: PRIMARY_MEDIUM,
    fontSize: 14,
    marginLeft: 4,
    textAlign: 'left',
    flex: 1,
  },
});
