import React from 'react';
import {View, StyleSheet, TouchableOpacity} from 'react-native';
import dayjs from 'dayjs';
import {
  appStyles,
  BLACK,
  ERROR_COLOR,
  PRIMARY,
  PRIMARY_MEDIUM,
  THEME_COLOR,
  WHITE,
} from '../../theme';
import Text from '../../components/customText';
import {useNavigation} from '@react-navigation/native';
import {ROUTES} from '../../navigation/routes';
import {Icon} from '@rneui/themed';
import {ICON_ORIGIN} from '../../constants';

const HomeNoticeBoardComponent = ({notice, screenName}) => {
  const navigation = useNavigation();
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      style={styles.container}
      onPress={() => navigation.navigate(ROUTES.NOTIFICATION_DETAIL, {notice})}>
      <View style={appStyles.rowSpread}>
        <Icon
          name="bell-badge"
          type={ICON_ORIGIN.MATERIAL_COMMUNITY}
          color={ERROR_COLOR}
        />
        <Text color={BLACK}>
          {dayjs(notice?.created_at).format('DD MMM YYYY, hh:mm a')}
        </Text>
      </View>
      <View>
        <Text
          ff={PRIMARY_MEDIUM}
          color={THEME_COLOR}
          style={styles.noticeTitle}>
          Sender: {notice?.sender_name}
        </Text>
        <Text
          numberOfLines={3}
          ff={PRIMARY_MEDIUM}
          color={PRIMARY}
          style={styles.noticeTitle}>
          {notice?.massage}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    // ...appStyles.rowSpread,
    backgroundColor: WHITE,
    margin: 12,
    padding: 8,
    ...appStyles.shadow,
    borderRadius: 12,
  },
  noticeTitle: {
    alignSelf: 'flex-start',
  },
  textStyle: {
    fontSize: 14, // Set your desired font size
    lineHeight: 20, // Set your desired line height
    height: 60, // lineHeight * number of lines (24 * 4)
    overflow: 'hidden',
  },
});

export default HomeNoticeBoardComponent;
