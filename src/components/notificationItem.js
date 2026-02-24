/* eslint-disable react-native/no-inline-styles */
import React, {useState} from 'react';
import {View, StyleSheet, TouchableOpacity} from 'react-native';
import dayjs from 'dayjs';
import {map} from 'lodash';
import {
  appStyles,
  BLACK,
  ERROR_COLOR,
  GRAY_COLOR,
  PRIMARY,
  PRIMARY_MEDIUM,
  PRIMARY_SEMIBOLD,
  TEXT_COLOR_SECONDARY,
  THEME_COLOR,
  WHITE,
} from '../theme';
import Text from './customText';
import {Icon} from '@rneui/themed';
import {ROUTES} from '../navigation/routes';
import {useNavigation} from '@react-navigation/native';
import {StaffShowDialog} from './staffSelectDialog';
import {ICON_ORIGIN} from '../constants';

const RenderItem = ({item, isHr, loginData}) => {
  const [dialog, setDialog] = useState(false);
  const toggleDialog = () => setDialog(!dialog);
  const navigation = useNavigation();
  return (
    <TouchableOpacity
      onPress={() =>
        navigation.navigate(ROUTES.NOTIFICATION_DETAIL, {notice: item})
      }
      activeOpacity={0.7}
      style={[
        styles.container,
        {
          backgroundColor: WHITE,
        },
      ]}>
      <View style={appStyles.rowSpread}>
        <Icon
          name="bell-badge"
          type={ICON_ORIGIN.MATERIAL_COMMUNITY}
          color={ERROR_COLOR}
        />
        <Text color={BLACK}>
          {dayjs(item?.created_at).format('DD MMM YYYY, hh:mm a')}
        </Text>
      </View>

      {(item?.sender_id === loginData?.employer_id ||
        loginData?.employer_position_id === 'admin') &&
      item?.staff_names?.length > 0 ? (
        <TouchableOpacity
          onPress={toggleDialog}
          activeOpacity={0.89}
          style={{
            backgroundColor: GRAY_COLOR,
            borderRadius: 10,
            height: 30,
            justifyContent: 'center',
            width: 100,
            alignSelf: 'flex-end',
            marginVertical: 4,
          }}>
          <View style={appStyles.row}>
            <Text flex={1} fs={14} ml={12} ff={PRIMARY_SEMIBOLD}>
              Staffs
            </Text>
            <Icon
              name="chevron-down"
              type="entypo"
              containerStyle={{marginRight: 8}}
            />
          </View>
        </TouchableOpacity>
      ) : null}

      <View>
        <Text
          ff={PRIMARY_MEDIUM}
          color={THEME_COLOR}
          style={styles.noticeTitle}>
          Sender: {item?.sender_name}
        </Text>
        <Text
          numberOfLines={3}
          ff={PRIMARY_MEDIUM}
          color={PRIMARY}
          style={styles.noticeTitle}>
          {item?.massage}
        </Text>
      </View>

      <StaffShowDialog
        visible={dialog}
        toggle={toggleDialog}
        data={item?.staff_names}
        isMeeting
      />
    </TouchableOpacity>
  );
};

const NotificationItem = ({NotificationData, isHr, loginData}) => {
  return (
    <View>
      {map(NotificationData, (item, index) => (
        <RenderItem
          key={index.toString()}
          item={item}
          isHr={isHr}
          loginData={loginData}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...appStyles.shadow,
    backgroundColor: WHITE,
    marginHorizontal: 12,
    marginVertical: 8,
    borderRadius: 8,
    padding: 8,
  },
});

export default NotificationItem;
