/* eslint-disable react/no-unstable-nested-components */
import React, {useEffect, useState} from 'react';
import BaseView from '../../../../components/baseView';
import Text from '../../../../components/customText';
import BackButton from '../../../../components/backButton';
import Timeline from 'react-native-timeline-flatlist';
import {
  Linking,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  PRIMARY_BOLD,
  THEME_COLOR,
  PRIMARY_SEMIBOLD,
  SECONDARY,
  TERTIARY,
  WHITE,
  appStyles,
  WARNING_COLOR,
  SUCCESS_COLOR,
  BACKGROUNDCOLOR,
  BLACK,
} from '../../../../theme';
import {Icon} from '@rneui/themed';
import {ICON_ORIGIN, STATUS} from '../../../../constants';
import RNImmediatePhoneCall from 'react-native-immediate-phone-call';
import {useNavigation, useRoute} from '@react-navigation/native';
import {ROUTES} from '../../../../navigation/routes';
import {CardItem} from '../../../../components/cardItem';
import CustomButton from '../../../../components/customButton';
import {RenderEmptyData} from '../../../../components/renderEmptyData';
import {useCrmStore} from '../../../../store/useCrmStore';
import dayjs from 'dayjs';
import Loader from '../../../../components/loader';
import {useAppStore} from '../../../../store/useAppStore';
import {useQuery} from '@tanstack/react-query';
import {apis} from '../../../../service/api';
import {size} from 'lodash';

const ConnectedDetailScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const isAdmin = useAppStore(s => s.isAdmin);
  const userId = useAppStore(s => s.userId);
  const vendorId = useAppStore(s => s.vendorId);
  const {customerData} = route.params;
  const [selectedButton, setSelectedButton] = useState(1);
  const buttons = [
    {id: 1, label: 'Profile'},
    {id: 2, label: 'Follow Up'},
  ];
  const handleButtonPress = buttonId => {
    setSelectedButton(buttonId);
  };
  const {data: customFieldValues, isLoading: isCustomFieldValuesLoading} =
    useQuery({
      queryKey: ['CustomFieldValuesTelecalling'],
      queryFn: async () => {
        const res = await apis.getTelecallingCustomFieldValues({
          VENDOR_ID: vendorId,
          ID: customerData?.ID,
        });
        return res.data?.data;
      },
      enabled: !!(vendorId && customerData?.ID),
    });
  const getAllTeleReminders = useCrmStore(s => s.getAllTeleReminders);
  const telecallingFollowUpStatus = useCrmStore(
    s => s.telecallingFollowUpStatus,
  );
  const allTeleRemindersStatus = useCrmStore(s => s.allTeleRemindersStatus);
  const allTeleReminderData = useCrmStore(s => s.allTeleReminderData);
  const [timeData, setTimeData] = useState(null);

  useEffect(() => {
    if (selectedButton === 2) {
      getAllTeleReminders({
        VENDOR_ID: vendorId,
        telecalling_ID: customerData?.ID,
        STAFF_ID: isAdmin ? null : userId,
      }).then(res => {
        const tempArr = res?.data?.data?.map(item => {
          return {
            time: dayjs(item?.DATE_ADDED).format('DD MMM, YY hh:mm a'),
            title: item?.TITLE,
            description:
              (item?.DURATION ? `Duration: ${item.DURATION} hrs\n` : '') +
              (item?.REMARKS ? `Remarks: ${item.REMARKS}` : '') +
              ((item?.TITLE === 'Interested' || item?.TITLE === 'Call Back') &&
              item?.REMARKS &&
              item?.REMINDER_DATE
                ? '\n'
                : '') +
              ((item?.TITLE === 'Interested' || item?.TITLE === 'Call Back') &&
              item?.REMINDER_DATE
                ? `Reminder Time: ${dayjs(item.REMINDER_DATE).format(
                    'DD MMM, YY hh:mm a',
                  )}`
                : ''),
          };
        });
        setTimeData(tempArr);
      });
    }
  }, [selectedButton, telecallingFollowUpStatus]);

  const RenderContent = () => {
    if (selectedButton === 1) {
      const description = customerData?.DESCRIPTION || '';
      // Replace <br> with newline characters
      const formattedDescription = description.replace(/<br\s*\/?>/g, '\n');
      return (
        <BaseView style={{padding: 16, backgroundColor: BACKGROUNDCOLOR}}>
          <CardItem
            placeholder={'Name'}
            value={customerData?.NAME}
            placeholderColor={THEME_COLOR}
            valueColor={BLACK}
          />
          {customerData?.COMPANY && (
            <CardItem
              placeholder={'Company'}
              value={customerData?.COMPANY}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}
          {customerData?.PHONE && (
            <CardItem
              placeholder={'Phone'}
              value={customerData?.PHONE}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}
          {customerData?.EMAIL && (
            <CardItem
              placeholder={'Email'}
              value={customerData?.EMAIL}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}

          {customerData?.WEBSITE && (
            <CardItem
              placeholder={'Website'}
              value={customerData?.WEBSITE}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}
          {customerData?.GST && (
            <CardItem
              placeholder={'GST Number'}
              value={customerData?.GST}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}

          {customerData?.ADDRESS && (
            <CardItem
              placeholder={'Address'}
              value={customerData?.ADDRESS}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}
          {customerData?.CITY && (
            <CardItem
              placeholder={'City'}
              value={customerData?.CITY}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}
          {customerData?.STATE && (
            <CardItem
              placeholder={'State'}
              value={customerData?.STATE}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}
          {customerData?.ZIPCODE && (
            <CardItem
              placeholder={'Zipcode'}
              value={customerData?.ZIPCODE}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}

          {customerData?.FOLLOW_UP && (
            <CardItem
              placeholder={'Last follow up'}
              value={customerData?.FOLLOW_UP}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}
          {customerData?.TAGS && (
            <CardItem
              style={{
                backgroundColor: SECONDARY,
                paddingHorizontal: 4,
                borderRadius: 4,
              }}
              placeholder={'Items'}
              value={customerData?.TAGS}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}
          {customerData?.DESCRIPTION && (
            <CardItem
              placeholder={'Description'}
              value={formattedDescription}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}
          {size(customFieldValues?.customfields) > 0 &&
            customFieldValues?.customfields?.map(
              item =>
                item?.FIELD_VALUE !== null && (
                  <CardItem
                    key={item?.ID}
                    placeholder={item?.FIELD_NAME}
                    value={
                      item?.FIELD_TYPE === 'datepicker'
                        ? dayjs(item?.FIELD_VALUE).format('DD MMMM, YYYY')
                        : item?.FIELD_VALUE
                    }
                    placeholderColor={THEME_COLOR}
                    valueColor={BLACK}
                  />
                ),
            )}
          <CardItem
            placeholder={'Added on'}
            value={customerData?.DATE_ADDED}
            placeholderColor={THEME_COLOR}
            valueColor={BLACK}
          />
        </BaseView>
      );
    } else if (selectedButton === 2) {
      return (
        <BaseView style={{padding: 16, backgroundColor: BACKGROUNDCOLOR}}>
          <CustomButton
            title={'Add Follow Up'}
            onPress={() => {
              navigation.navigate(ROUTES.ADD_FOLLOWUP_SCREEN, {
                customerData,
                from: 'Telecalling',
              });
            }}
          />
          <RenderEmptyData
            myData={allTeleReminderData}
            style={{marginTop: 0}}
            text={'No Follow-ups Yet'}
            textColor={THEME_COLOR}
          />
          <Timeline
            data={timeData}
            circleSize={20}
            circleColor={SUCCESS_COLOR}
            lineColor={SUCCESS_COLOR}
            timeContainerStyle={{minWidth: 52, marginTop: -5}}
            timeStyle={{
              textAlign: 'center',
              backgroundColor: WARNING_COLOR,
              color: 'white',
              padding: 5,
              borderRadius: 13,
            }}
            descriptionStyle={{color: THEME_COLOR}}
            titleStyle={{color: THEME_COLOR}}
            options={{
              style: {paddingTop: 15},
            }}
          />
        </BaseView>
      );
    }
  };

  return (
    <BaseView style={{backgroundColor: SECONDARY}}>
      <Loader
        loading={
          allTeleRemindersStatus === STATUS.FETCHING ||
          isCustomFieldValuesLoading
        }
      />
      <BackButton
        title={'Telecalling Details'}
        titleColor={THEME_COLOR}
        iconColor={THEME_COLOR}
      />
      <ScrollView
        contentContainerStyle={{flexGrow: 1}}
        stickyHeaderIndices={[3]}
        showsVerticalScrollIndicator={false}>
        <Text mt={20} style={leadDetailStyles.tempImg}>
          {customerData?.NAME?.slice(0, 1)}
        </Text>
        <Text
          style={{...appStyles.title, color: THEME_COLOR}}
          ta={'center'}
          mt={20}>
          {customerData?.NAME}
        </Text>

        <View
          style={{
            ...appStyles.row,
            justifyContent: 'space-evenly',
            marginTop: 20,
          }}>
          <View>
            <TouchableOpacity
              style={[leadDetailStyles.iconTouch, {backgroundColor: WHITE}]}
              onPress={() => {
                RNImmediatePhoneCall.immediatePhoneCall(
                  `${customerData?.PHONE?.match(/\d{10}$/)[0]}`,
                );
                navigation.navigate(ROUTES.LEAD_AFTER_CALL_SCREEN, {
                  customerData,
                  from: 'Telecalling',
                });
              }}>
              <Icon
                name="phone"
                type={ICON_ORIGIN.FONT_AWESOME}
                color={'#0057cc'}
                size={25}
              />
            </TouchableOpacity>
            <Text
              ff={PRIMARY_SEMIBOLD}
              color={THEME_COLOR}
              fs={14}
              ta={'center'}>
              Phone
            </Text>
          </View>
          <View>
            <TouchableOpacity
              style={[leadDetailStyles.iconTouch, {backgroundColor: WHITE}]}
              onPress={() =>
                Linking.openURL(
                  `whatsapp://send?phone=+91${
                    customerData?.PHONE?.match(/\d{10}$/)[0]
                  }&text=${encodeURIComponent('Hello')}`,
                )
              }>
              <Icon
                name="whatsapp"
                type={ICON_ORIGIN.FONT_AWESOME}
                color="#77d952"
                size={25}
              />
            </TouchableOpacity>
            <Text
              ff={PRIMARY_SEMIBOLD}
              color={THEME_COLOR}
              fs={14}
              ta={'center'}>
              Whatsapp
            </Text>
          </View>
        </View>
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 0,
            backgroundColor: SECONDARY,
          }}>
          <View style={leadDetailStyles.buttonGroup}>
            {buttons.map(button => (
              <TouchableOpacity
                key={button.id}
                style={leadDetailStyles.button}
                onPress={() => handleButtonPress(button.id)}>
                <Text
                  style={[
                    leadDetailStyles.buttonText,
                    selectedButton === button.id &&
                      leadDetailStyles.selectedButtonText,
                  ]}>
                  {button.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <RenderContent />
      </ScrollView>
    </BaseView>
  );
};
export const leadDetailStyles = StyleSheet.create({
  tempImg: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: TERTIARY,
    textAlign: 'center',
    fontSize: 60,
    color: THEME_COLOR,
    verticalAlign: 'middle',
    alignSelf: 'center',
    marginTop: 20,
  },
  companyName: {
    backgroundColor: TERTIARY,
    padding: 5,
    paddingHorizontal: 8,
    alignSelf: 'center',
    marginTop: 10,
    borderRadius: 15,
  },
  iconTouch: {
    // backgroundColor: TERTIARY,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    alignSelf: 'center',
  },
  buttonGroup: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    marginTop: 20,
  },
  buttonText: {
    fontSize: 15,
    color: WHITE,
    fontFamily: PRIMARY_BOLD,
  },
  selectedButtonText: {
    borderBottomWidth: 4,
    borderColor: THEME_COLOR,
    paddingBottom: 4,
    color: THEME_COLOR,
  },
  containerStyle: {
    flex: 1,
  },
  labelText: {
    color: THEME_COLOR,
    marginLeft: 13,
    marginVertical: 4,
    fontSize: 14,
  },
  inputContainerStyle: {
    borderWidth: 1,
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  leftContainer: {
    flex: 1,
    justifyContent: 'space-around',
    alignItems: 'flex-end',
  },
  rightContainer: {
    flex: 1,
    justifyContent: 'space-around',
    alignItems: 'flex-start',
  },
  dateContainer: {
    alignItems: 'flex-end',
  },
  callContainer: {
    alignItems: 'flex-start',
  },
  line: {
    width: 2,
    height: '100%',
    backgroundColor: 'black',
  },
});

export default ConnectedDetailScreen;
