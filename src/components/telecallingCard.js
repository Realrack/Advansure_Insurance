/* eslint-disable react-native/no-inline-styles */
/* eslint-disable react/no-unstable-nested-components */
import React from 'react';
import {useNavigation} from '@react-navigation/native';
import {Icon, ListItem} from '@rneui/themed';
import {Linking, TouchableOpacity, View} from 'react-native';
import {projectStyles} from '../screens/main/MyCrm/Projects/projects';
import {
  BLACK,
  PRIMARY_MEDIUM,
  PRIMARY_SEMIBOLD,
  SECONDARY,
  THEME_COLOR,
  appStyles,
} from '../theme';
import {ICON_ORIGIN} from '../constants';
import Text from './customText';
import {ROUTES} from '../navigation/routes';
import RNImmediatePhoneCall from 'react-native-immediate-phone-call';
import dayjs from 'dayjs';
import {useMutation} from '@tanstack/react-query';
import {apis} from '../service/api';
import {showErrorToast, showSuccessToast} from '../utils/ToastManager';
import {useAppStore} from '../store/useAppStore';

export const TelecallinCard = ({
  vendorId,
  customerData,
  staffListData,
  title,
  fallback,
  onDelete,
}) => {
  const navigation = useNavigation();
  const isTeamLeader = useAppStore(s => s.isTeamLeader);
  const {mutate} = useMutation({
    mutationFn: async payload => {
      const {uri, data} = payload;
      const res = await apis.deleteRow(uri, data);
      return res.data;
    },
    onSuccess: data => {
      if (data?.type === 'success') {
        showSuccessToast(
          data?.message === 'Row deleted'
            ? 'Data Deleted Successfully!'
            : data?.message,
        );
        onDelete();
      } else {
        showErrorToast(`${data?.message}`);
      }
    },
  });

  return (
    <>
      <ListItem.Swipeable
        leftContent={
          title !== 'Dropped Contact'
            ? reset => (
                <TouchableOpacity
                  onPress={() => {
                    navigation.navigate(ROUTES.PATCH_TELECALLING, {
                      staffListData,
                      customerData,
                    });
                    reset();
                  }}
                  style={projectStyles.buttonStyle}>
                  <Icon
                    name="edit"
                    color="#fdb93c"
                    type="feather"
                    reverse={true}
                    reverseColor="#fff"
                  />
                </TouchableOpacity>
              )
            : null
        }
        rightContent={
          isTeamLeader
            ? reset => (
                <TouchableOpacity
                  onPress={() => {
                    const params = {
                      VENDOR_ID: vendorId,
                      ID: customerData?.ID,
                    };
                    mutate({uri: 'deletearow/telecalling', data: params});
                    reset();
                  }}
                  style={projectStyles.buttonStyle}>
                  <Icon
                    name="delete"
                    color="#ff4500"
                    reverse={true}
                    reverseColor="#fff"
                  />
                </TouchableOpacity>
              )
            : null
        }
        containerStyle={projectStyles.swipeContainerStyle}>
        <View style={{flex: 1}}>
          <View
            style={{
              ...appStyles.rowSpread,
              backgroundColor: SECONDARY,
              margin: -12,
              borderTopLeftRadius: 8,
              borderTopRightRadius: 8,
              paddingRight: 12,
              marginBottom: 0,
            }}>
            <View
              style={{
                ...appStyles.row,
                paddingHorizontal: 8,
                paddingBottom: 8,
              }}>
              <Icon
                name="bookmark"
                type={ICON_ORIGIN.FONT_AWESOME}
                color={THEME_COLOR}
                containerStyle={{marginTop: -2.5}}
              />
              {title === 'Follow Up' ? (
                <Text
                  style={{
                    ...appStyles.subTitle,
                    color: THEME_COLOR,
                    marginLeft: 16,
                  }}>
                  {title ? `${title} :-` : 'New Contact'}
                </Text>
              ) : (
                <Text
                  style={{
                    ...appStyles.subTitle,
                    color: THEME_COLOR,
                    marginLeft: 16,
                  }}>
                  {title ? title : 'New Contact'}
                </Text>
              )}
              <Text
                style={{
                  ...appStyles.subTitle,
                  color: THEME_COLOR,
                  marginLeft: 16,
                }}>
                {customerData?.FOLLOW_UP}
              </Text>
            </View>
            <View style={{...appStyles.rowSpread}}>
              {title !== 'Dropped Contact' && (
                <TouchableOpacity
                  onPress={() => {
                    RNImmediatePhoneCall.immediatePhoneCall(
                      `${customerData?.PHONE?.match(/\d{10}$/)[0]}`,
                    );
                    setTimeout(() => {
                      navigation.navigate(ROUTES.LEAD_AFTER_CALL_SCREEN, {
                        customerData,
                        from: 'Telecalling',
                      });
                    }, 500);
                  }}>
                  <Icon name="phone" color={THEME_COLOR} />
                </TouchableOpacity>
              )}
              {title !== 'Dropped Contact' && (
                <TouchableOpacity
                  onPress={() =>
                    Linking.openURL(
                      `whatsapp://send?phone=+91${
                        customerData?.PHONE?.match(/\d{10}$/)[0]
                      }&text=${encodeURIComponent('Hello')}`,
                    )
                  }
                  style={{marginHorizontal: 12}}>
                  <Icon
                    name="whatsapp"
                    color={THEME_COLOR}
                    type="font-awesome"
                  />
                </TouchableOpacity>
              )}
              {title !== 'Dropped Contact' && (
                <TouchableOpacity
                  onPress={() => {
                    navigation.navigate(ROUTES.CONNECTED_DETAIL_SCREEN, {
                      customerData,
                    });
                  }}>
                  <Icon name="eye" color={THEME_COLOR} type="feather" />
                </TouchableOpacity>
              )}
            </View>
          </View>
          {customerData?.PHONE && (
            <Text ff={PRIMARY_MEDIUM} fs={15} color={BLACK}>
              {customerData?.PHONE}
            </Text>
          )}
          {customerData?.NAME && (
            <Text ff={PRIMARY_SEMIBOLD} fs={15} color={THEME_COLOR}>
              {customerData?.NAME}
            </Text>
          )}
          {customerData?.COMPANY && (
            <Text ff={PRIMARY_SEMIBOLD} fs={15} color={THEME_COLOR}>
              ({customerData?.COMPANY})
            </Text>
          )}
          {customerData?.EMAIL && (
            <View style={{...appStyles.row, flex: 1}}>
              <Text color={THEME_COLOR} style={{alignSelf: 'flex-start'}}>
                Email:
              </Text>
              <Text ml={10} color={BLACK} style={{flex: 1}}>
                {customerData?.EMAIL}
              </Text>
            </View>
          )}
          {customerData?.WEBSITE && (
            <View style={{...appStyles.row, flex: 1}}>
              <Text color={THEME_COLOR} style={{alignSelf: 'flex-start'}}>
                Website:
              </Text>
              <Text ml={10} color={BLACK} style={{flex: 1}}>
                {customerData?.WEBSITE}
              </Text>
            </View>
          )}
          {customerData?.FATHER_NAME && (
            <View style={{...appStyles.row, flex: 1}}>
              <Text color={THEME_COLOR} style={{alignSelf: 'flex-start'}}>
                Father Name:
              </Text>
              <Text ml={10} color={BLACK} style={{flex: 1}}>
                {customerData?.FATHER_NAME}
              </Text>
            </View>
          )}
          {customerData?.GST && (
            <View style={{...appStyles.row, flex: 1}}>
              <Text color={THEME_COLOR} style={{alignSelf: 'flex-start'}}>
                GST Number:
              </Text>
              <Text ml={10} color={BLACK} style={{flex: 1}}>
                {customerData?.GST}
              </Text>
            </View>
          )}
          {customerData?.TAGS && (
            <View
              style={{
                ...appStyles.row,
                flex: 1,
                backgroundColor: SECONDARY,
                paddingHorizontal: 4,
                borderRadius: 4,
              }}>
              <Text
                color={THEME_COLOR}
                style={{
                  alignSelf: 'flex-start',
                }}>
                Items:
              </Text>
              <Text ml={10} color={BLACK} style={{flex: 1}}>
                {customerData?.TAGS}
              </Text>
            </View>
          )}

          {customerData?.ADDRESS && (
            <View style={{...appStyles.row, flex: 1}}>
              <Text color={THEME_COLOR} style={{alignSelf: 'flex-start'}}>
                Address:
              </Text>
              <Text ml={10} color={BLACK} style={{flex: 1}}>
                {customerData?.ADDRESS?.trim()}
              </Text>
            </View>
          )}
          {customerData?.CITY && (
            <View style={{...appStyles.row, flex: 1}}>
              <Text color={THEME_COLOR} style={{alignSelf: 'flex-start'}}>
                City:
              </Text>
              <Text ml={10} color={BLACK} style={{flex: 1}}>
                {customerData?.CITY}
              </Text>
            </View>
          )}
          {customerData?.STATE && (
            <View style={{...appStyles.row, flex: 1}}>
              <Text color={THEME_COLOR} style={{alignSelf: 'flex-start'}}>
                State:
              </Text>
              <Text ml={10} color={BLACK} style={{flex: 1}}>
                {customerData?.STATE}
              </Text>
            </View>
          )}
          {customerData?.ZIPCODE && (
            <View style={{...appStyles.row, flex: 1}}>
              <Text color={THEME_COLOR} style={{alignSelf: 'flex-start'}}>
                Pincode:
              </Text>
              <Text ml={10} color={BLACK} style={{flex: 1}}>
                {customerData?.ZIPCODE}
              </Text>
            </View>
          )}

          {isTeamLeader && (
            <View style={{...appStyles.row, flex: 1}}>
              <Text color={THEME_COLOR} style={{alignSelf: 'flex-start'}}>
                Assigned To:
              </Text>
              <Text ml={10} color={BLACK} style={{flex: 1}}>
                {customerData?.STAFF_NAME ?? 'None'}
              </Text>
            </View>
          )}
          {customerData?.TITLE_NAME?.TITLE && (
            <View style={{...appStyles.row, flex: 1}}>
              <Text color={THEME_COLOR} style={{alignSelf: 'flex-start'}}>
                From Title:
              </Text>
              <Text ml={10} color={BLACK} style={{flex: 1}}>
                {customerData?.TITLE_NAME?.TITLE}
              </Text>
            </View>
          )}
          {title === 'Follow Up' && (
            <>
              {customerData?.REMINDER_DATE &&
                (customerData?.FOLLOW_UP === 'Call Back' ||
                customerData?.FOLLOW_UP === 'Interested' ? (
                  <View
                    style={{
                      ...appStyles.row,
                      flex: 1,
                      backgroundColor: '#e9ff32',
                      alignSelf: 'flex-start',
                      borderRadius: 4,
                    }}>
                    <Text color={BLACK} style={{alignSelf: 'flex-start'}}>
                      Follow up time:
                    </Text>
                    <Text ml={10} color={BLACK} style={{flex: 1}}>
                      {dayjs(customerData?.REMINDER_DATE).format(
                        'DD MMMM, YYYY hh:mm A',
                      )}
                    </Text>
                  </View>
                ) : null)}
              {customerData?.REMARKS && (
                <View style={{...appStyles.row, flex: 1}}>
                  <Text color={THEME_COLOR} style={{alignSelf: 'flex-start'}}>
                    Remarks:
                  </Text>
                  <Text ml={10} color={BLACK} style={{flex: 1}}>
                    {customerData?.REMARKS}
                  </Text>
                </View>
              )}
              {customerData?.DURATION && (
                <View style={{...appStyles.row, flex: 1}}>
                  <Text color={THEME_COLOR} style={{alignSelf: 'flex-start'}}>
                    Duration:
                  </Text>
                  <Text ml={10} color={BLACK} style={{flex: 1}}>
                    {customerData?.DURATION} hrs
                  </Text>
                </View>
              )}
            </>
          )}
          {customerData?.REASON && (
            <View style={{...appStyles.row, flex: 1}}>
              <Text color={THEME_COLOR} style={{alignSelf: 'flex-start'}}>
                Reason:
              </Text>
              <Text ml={10} color={BLACK} style={{flex: 1}}>
                {customerData?.REASON}
              </Text>
            </View>
          )}
          {title !== 'Dropped Contact' && (
            <TouchableOpacity
              onPress={() => fallback(customerData?.ID)}
              style={{
                alignSelf: 'flex-end',
                backgroundColor: SECONDARY,
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 8,
                marginTop: 4,
              }}>
              <Text color={THEME_COLOR} ff={PRIMARY_SEMIBOLD}>
                Convert To Lead
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </ListItem.Swipeable>
      <View style={{height: 20}} />
    </>
  );
};
