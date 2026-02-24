import React from 'react';
import {Icon} from '@rneui/themed';
import SwipeButton from 'rn-swipe-button';
import {PRIMARY_MEDIUM, THEME_COLOR, WHITE} from '../theme';
import {StyleSheet} from 'react-native';

export const CustomSwipeButton = ({onSuccess, title, isLeft, ...props}) => {
  return (
    <SwipeButton
      {...props}
      containerStyles={styles.containerStyles}
      enableReverseSwipe={isLeft ? false : true}
      title={title}
      onSwipeSuccess={onSuccess}
      railBackgroundColor={THEME_COLOR}
      railBorderColor={THEME_COLOR}
      railFillBackgroundColor="rgba(73, 57, 59, 0.8)"
      railFillBorderColor={WHITE}
      railStyles={styles.railStyles}
      thumbIconBackgroundColor={WHITE}
      titleStyles={styles.titleStyles}
      height={45}
      thumbIconComponent={() =>
        isLeft ? (
          <Icon name="right" type="ant-design" size={35} color={THEME_COLOR} />
        ) : (
          <Icon name="left" type="ant-design" size={35} color={THEME_COLOR} />
        )
      }
      thumbIconBorderColor={THEME_COLOR}
      width={'85%'}
    />
  );
};

const styles = StyleSheet.create({
  containerStyles: {
    alignSelf: 'center',
  },
  railStyles: {
    borderWidth: 1,
  },
  titleStyles: {
    color: WHITE,
    fontFamily: PRIMARY_MEDIUM,
    textAlign: 'left',
    fontSize: 14,
  },
});
