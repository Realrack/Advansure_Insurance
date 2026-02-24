/* eslint-disable react-native/no-inline-styles */
/* eslint-disable react/no-unstable-nested-components */
import React from 'react';
import {useNavigation} from '@react-navigation/native';
import {Icon, ListItem} from '@rneui/themed';
import {Linking, TouchableOpacity} from 'react-native';
import {projectStyles} from '../screens/main/MyCrm/Projects/projects';
import {View} from 'react-native';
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
import {useMutation} from '@tanstack/react-query';
import {apis} from '../service/api';
import {showErrorToast, showSuccessToast} from '../utils/ToastManager';
import dayjs from 'dayjs';
import {useAppStore} from '../store/useAppStore';

export const LeadCard = ({
  customerData,
  staffListData,
  leadSourceListData,
  leadStatusListData,
  title,
  vendorId,
  onDelete,
  onRestore,
}) => {
  const navigation = useNavigation();
  const isTeamLeader = useAppStore(s => s.isTeamLeader);
  const selectedStaff = customerData?.staff?.filter(i => i.selected == 1);
  const selectedStatus = customerData?.status?.filter(i => i.selected == 1);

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
          title !== 'Dropped Lead'
            ? reset => (
                <TouchableOpacity
                  onPress={() => {
                    navigation.navigate(ROUTES.PATCH_LEAD_SCREEN, {
                      staffListData,
                      customerData,
                      leadSourceListData,
                      leadStatusListData,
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
                    mutate({uri: 'deletearow/lead', data: params});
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
                containerStyle={{marginTop: -2}}
              />
              <Text
                style={{
                  ...appStyles.subTitle,
                  color: THEME_COLOR,
                  marginLeft: 16,
                }}>
                {title ? title : 'Lead'}
              </Text>
              <Text
                style={{
                  ...appStyles.subTitle,
                  color: THEME_COLOR,
                  marginLeft: 16,
                }}>
                {selectedStatus[0]?.name ?? ''}
              </Text>
            </View>
            <View style={{...appStyles.rowSpread}}>
              {title !== 'Dropped Lead' && (
                <TouchableOpacity
                  onPress={() => {
                    RNImmediatePhoneCall.immediatePhoneCall(
                      `${customerData?.PHONE?.match(/\d{10}$/)[0]}`,
                    );
                    setTimeout(() => {
                      navigation.navigate(ROUTES.LEAD_AFTER_CALL_SCREEN, {
                        customerData,
                        from: 'Lead',
                        leadStatusListData,
                      });
                    }, 500);
                  }}>
                  <Icon name="phone" color={THEME_COLOR} />
                </TouchableOpacity>
              )}
              {title !== 'Dropped Lead' && (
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

              <TouchableOpacity
                onPress={() => {
                  navigation.navigate(ROUTES.LEAD_DETAIL_SCREEN, {
                    customerData,
                    staffListData,
                    leadSourceListData,
                    leadStatusListData,
                    title,
                  });
                }}>
                <Icon name="eye" color={THEME_COLOR} type="feather" />
              </TouchableOpacity>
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
            <Text ff={PRIMARY_SEMIBOLD} fs={12} color={THEME_COLOR}>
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
          {customerData?.ADDRESS && (
            <View style={{...appStyles.row, flex: 1}}>
              <Text color={THEME_COLOR} style={{alignSelf: 'flex-start'}}>
                Address:
              </Text>
              <Text ml={10} color={BLACK} style={{flex: 1}}>
                {customerData?.ADDRESS}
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
                {selectedStaff[0]?.name ?? 'None'}
              </Text>
            </View>
          )}
          {customerData?.FOLLOWUP_DATE && title !== 'Dropped Lead' && (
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
                {dayjs(customerData?.FOLLOWUP_DATE).format(
                  'DD MMMM, YYYY hh:mm A',
                )}
              </Text>
            </View>
          )}
          {title === 'Follow Up' && (
            <View style={{...appStyles.row, flex: 1}}>
              <Text color={THEME_COLOR} style={{alignSelf: 'flex-start'}}>
                Remarks:
              </Text>
              <Text ml={10} color={BLACK} style={{flex: 1}}>
                {customerData?.FOLLOW_UP}
              </Text>
            </View>
          )}

          {title !== 'Dropped Lead' && (
            <TouchableOpacity
              onPress={() =>
                navigation.navigate(ROUTES.CONVERT_TO_CUSTOMER, {
                  staffListData,
                  customerData,
                })
              }
              style={{
                alignSelf: 'flex-end',
                backgroundColor: SECONDARY,
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 8,
                marginTop: 4,
              }}>
              <Text color={THEME_COLOR} ff={PRIMARY_SEMIBOLD}>
                Convert To Customer
              </Text>
            </TouchableOpacity>
          )}
          {title === 'Dropped Lead' && (
            <TouchableOpacity
              onPress={() => onRestore(customerData?.ID)}
              style={{
                alignSelf: 'flex-end',
                backgroundColor: SECONDARY,
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 8,
                marginTop: 4,
              }}>
              <Text color={THEME_COLOR} ff={PRIMARY_SEMIBOLD}>
                Restore Lead
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </ListItem.Swipeable>
      <View style={{height: 20}} />
    </>
  );
};
