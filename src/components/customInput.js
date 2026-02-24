// CustomInput.js
import React, {memo, useState, forwardRef} from 'react';
import {Input} from '@rneui/themed';
import {BLACK, THEME_COLOR, GRAY_COLOR, PRIMARY_REGULAR, WHITE} from '../theme';

const CustomInput = forwardRef((props, ref) => {
  const [focused, setFocused] = useState(false);
  const [showPasswordText, togglePasswordText] = useState(false);

  const onFocus = () => {
    setFocused(true);
    props?.onFocus();
  };

  const onBlur = () => {
    setFocused(false);
    props?.onBlur();
  };

  const inputContainerStyle = {
    ...{
      backgroundColor: WHITE,
      borderRadius: 10,
      Vertical: 2,
      paddingHorizontal: 10,
    },
    ...props?.inputContainerStyle,
    ...(focused ? {borderColor: THEME_COLOR} : {borderColor: GRAY_COLOR}),
  };

  const labelStyle = {
    ...props?.labelStyle,
    ...(focused
      ? {
          fontFamily: PRIMARY_REGULAR,
          color: THEME_COLOR,
          marginVertical: 3,
          fontSize: 14,
          marginLeft: 5,
          fontWeight: 'normal',
        }
      : {
          color: 'transparent',
          fontSize: 0,
        }),
  };

  const inputStyle = {
    ...props?.inputStyle,
    ...{
      color: BLACK,
      fontFamily: PRIMARY_REGULAR,
      fontSize: 14,
      paddingLeft: 5,
    },
  };

  const disabledStyle = {
    ...props?.disabledInputStyle,
    ...{
      borderWidth: 1,
      borderColor: THEME_COLOR,
      margin: -13,
      borderRadius: 8,
    },
  };

  const leftIcon = {
    ...props?.leftIcon,
    ...(focused ? {color: THEME_COLOR} : {}),
  };

  let rightIcon = {
    ...props?.rightIcon,
    ...(focused ? {color: THEME_COLOR} : {color: GRAY_COLOR}),
  };

  if (props?.password) {
    let passwordToggler = {
      type: 'ionicon',
      name: showPasswordText ? 'eye' : 'eye-off',
      onPress: () => togglePasswordText(!showPasswordText),
      containerStyle: {marginRight: 10},
      underlayColor: 'transparent',
    };

    rightIcon = {
      ...rightIcon,
      ...passwordToggler,
    };
  }

  return (
    <Input
      {...props}
      ref={ref}
      onFocus={onFocus}
      onBlur={onBlur}
      leftIcon={leftIcon}
      rightIcon={rightIcon}
      inputStyle={inputStyle}
      disabledInputStyle={disabledStyle}
      inputContainerStyle={inputContainerStyle}
      labelStyle={labelStyle}
      // label=""
      password={showPasswordText ? false : true}
      secureTextEntry={
        props?.password ? (showPasswordText ? false : true) : false
      }
      placeholderTextColor={GRAY_COLOR}
    />
  );
});

CustomInput.defaultProps = {
  onFocus: () => null,
  onBlur: () => null,
  leftIcon: {},
  rightIcon: {},
  labelStyle: {},
  password: false,
};

export default memo(CustomInput);
