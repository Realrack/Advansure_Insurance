import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import React from 'react';
import {Icon} from '@rneui/themed';
import {useNavigation} from '@react-navigation/native';
import {PRIMARY_SEMIBOLD, THEME_COLOR} from '../theme';

const BackButton = ({title, iconColor, titleColor}) => {
  const navigation = useNavigation();
  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Icon
          name="chevron-back"
          type="ionicon"
          color={iconColor ? iconColor : THEME_COLOR}
          size={30}
        />
      </TouchableOpacity>
      <Text
        style={[
          styles.text,
          {
            color: titleColor ? titleColor : THEME_COLOR,
          },
        ]}>
        {title}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    zIndex: 2,
  },
  text: {
    fontSize: 18,
    fontFamily: PRIMARY_SEMIBOLD,
    marginLeft: 15,
  },
});

export default BackButton;
