import React from 'react';
import {View, StyleSheet} from 'react-native';
import {Button, Icon} from '@rneui/themed';
import {PRIMARY_BOLD, TEXT_COLOR_SECONDARY, THEME_COLOR, WHITE} from '../theme';

const PlusIcon = () => (
  <Icon
    name="pluscircleo"
    type="antdesign"
    size={22}
    color={'#fff'}
    style={styles.buttonIcon}
  />
);

const AbsBottomButton = ({title, onPress}) => {
  return (
    <View style={styles.absStyle}>
      <Button
        iconRight
        containerStyle={styles.btnContainerStyle}
        title={title}
        onPress={onPress}
        icon={<PlusIcon />}
        size="lg"
        buttonStyle={styles.buttonStyle}
        titleStyle={styles.titleStyle}
        disabledStyle={{
          backgroundColor: TEXT_COLOR_SECONDARY,
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  absStyle: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(13,13,13,0.3)',
    paddingHorizontal: 25,
    zIndex: 0,
  },
  btnContainerStyle: {
    marginVertical: 20,
    zIndex: 0,
    marginHorizontal: 20,
    borderRadius: 10,
    backgroundColor: THEME_COLOR,
  },
  buttonIcon: {
    marginLeft: 10,
  },
  buttonStyle: {
    paddingHorizontal: 20,
    borderRadius: 10,
    backgroundColor: THEME_COLOR,
  },
  titleStyle: {
    fontFamily: PRIMARY_BOLD,
    fontSize: 16,
    color: WHITE,
  },
});

export default AbsBottomButton;
