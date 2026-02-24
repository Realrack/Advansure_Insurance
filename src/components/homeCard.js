import {useNavigation} from '@react-navigation/native';
import React from 'react';
import {WHITE, appStyles} from '../theme';
import {TouchableOpacity} from 'react-native';
import Text from './customText';
import {StyleSheet} from 'react-native';
import {useAppStore} from '../store/useAppStore';
import {ADMIN} from '../images';
import FastImage from 'react-native-fast-image';

export const Card = ({item, index, length, isMeetingManager}) => {
  const navigation = useNavigation();
  const isHr = useAppStore(s => s.isHr);
  return (
    <TouchableOpacity
      onPress={() => navigation.navigate(item?.route, item?.routesData)}
      style={{...styles.card, marginRight: index === length && isHr ? 12 : 0}}>
      {isMeetingManager && item?.title === 'Meetings' ? (
        <FastImage
          source={ADMIN}
          style={{width: 25, height: 25}}
          containerStyle={{
            position: 'absolute',
            right: 8,
            top: 4,
            bottom: 0,
          }}
        />
      ) : null}

      <FastImage
        style={{width: 80, height: 80}}
        source={item?.icon}
        resizeMode={FastImage.resizeMode.contain}
      />
      <Text mt={10} style={appStyles.subTitle}>
        {item?.title}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    ...appStyles.shadow,
    ...appStyles.center,
    backgroundColor: WHITE,
    flex: 0.48,
    borderRadius: 10,
    padding: 8,
  },
});
