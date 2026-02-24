import React from 'react';
import {Button} from '@rneui/themed';
import {StyleSheet} from 'react-native';
import {THEME_COLOR, PRIMARY_BOLD, TEXT_COLOR_SECONDARY} from '../theme';

const CustomButton = ({
  title,
  containerStyle,
  buttonStyle,
  titleStyle,
  disabledStyle,
  onPress,
  icon,
  iconContainerStyle,
  ...rest
}) => {
  return (
    <Button
      {...rest}
      title={title}
      containerStyle={[styles.containerStyle, containerStyle]}
      buttonStyle={[styles.buttonStyle, buttonStyle]}
      titleStyle={[styles.titleStyle, titleStyle]}
      diasabledStyle={[styles.diasabledStyle, disabledStyle]}
      raised={true}
      size="lg"
      icon={icon}
      iconContainerStyle={iconContainerStyle}
      onPress={onPress}
    />
  );
};

const styles = StyleSheet.create({
  containerStyle: {
    marginHorizontal: 10,
    borderRadius: 10,
    marginTop: 10,
    backgroundColor: THEME_COLOR,
  },
  buttonStyle: {
    paddingHorizontal: 40,
    borderRadius: 10,
    backgroundColor: THEME_COLOR,
  },
  titleStyle: {
    fontFamily: PRIMARY_BOLD,
    fontSize: 16,
  },
  disabledStyle: {
    backgroundColor: TEXT_COLOR_SECONDARY,
  },
});

export default CustomButton;
