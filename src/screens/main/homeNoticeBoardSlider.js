import React from 'react';
import {View, StyleSheet} from 'react-native';
import Swiper from 'react-native-swiper';
import {ROUTES} from '../../navigation/routes';
import HomeNoticeBoardComponent from './homeNoticeBoardComponent';

const HomeNoticeBoardSlider = ({noticeData}) => {
  return (
    <View style={styles.swiperContainer}>
      {noticeData?.length > 0 && (
        <Swiper
          loop
          autoplay
          height={130}
          showsPagination={false}
          autoplayTimeout={5}>
          {noticeData?.slice(0, 2)?.map((item, index) => (
            <View key={index}>
              <HomeNoticeBoardComponent
                notice={item}
                screenName={ROUTES.NOTICE_BOARD_DETAILS}
              />
            </View>
          ))}
        </Swiper>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  swiperContainer: {
    height: 130,
  },
});

export default HomeNoticeBoardSlider;
