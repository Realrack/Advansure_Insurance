import React, {useCallback, useEffect, useRef, useState} from 'react';
import Loader from '../../../../components/loader';
import BaseView from '../../../../components/baseView';
import {ScrollView, TouchableOpacity, View} from 'react-native';
import {RefreshControl} from 'react-native';
import {
  appStyles,
  BLACK,
  ERROR_COLOR,
  GRAY_COLOR,
  PRIMARY_SEMIBOLD,
  SECONDARY,
  SUCCESS_COLOR,
  THEME_COLOR,
  WHITE,
} from '../../../../theme';
import Text from '../../../../components/customText';
import {ICON_ORIGIN} from '../../../../constants';
import {Icon} from '@rneui/base';
import {showErrorToast, showSuccessToast} from '../../../../utils/ToastManager';
import {ROUTES} from '../../../../navigation/routes';
import {leadStyles} from './myTelecalling';
import {useAppStore} from '../../../../store/useAppStore';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {useMutation, useQuery} from '@tanstack/react-query';
import {apis} from '../../../../service/api';
import dayjs from 'dayjs';
import {ALERT} from '../../../../images';
import CustomButton from '../../../../components/customButton';
import RNImmediatePhoneCall from 'react-native-immediate-phone-call';
import MyAppLogo from '../../../../components/myLogo';
import {PERMISSIONS, RESULTS, check, request} from 'react-native-permissions';
import FastImage from 'react-native-fast-image';

const DialerScreen = () => {
  const navigation = useNavigation();
  const isAdmin = useAppStore(s => s.isAdmin);
  const userId = useAppStore(s => s.userId);
  const vendorId = useAppStore(s => s.vendorId);
  const [refresh, setRefresh] = useState(false);
  const [alertData, setAlertData] = useState(null);
  const firstTimeRef = React.useRef(true);
  const controllerRef = useRef(new AbortController());
  useFocusEffect(
    useCallback(() => {
      // Create a new AbortController when the screen is focused
      if (firstTimeRef.current) {
        firstTimeRef.current = false;
      } else {
        controllerRef.current = new AbortController();
      }
      return () => {
        // Abort request when screen is unfocused
        controllerRef.current.abort();
      };
    }, [refresh]),
  );

  const {mutate: fetchTodayFollowUps} = useMutation({
    mutationFn: async () => {
      const res = await apis.getTodayFollowUpsAlert({
        VENDOR_ID: vendorId,
        STAFF_ID: userId,
        filter_staff: userId,
        filter_related_to: 'telecallings',
        filter_date_reminder: dayjs().format('YYYY-MM-DD'),
      });

      let filteredData = res?.data?.data;

      // Filter out follow-ups that are missed or within a 10-minute future gap
      if (filteredData) {
        const now = new Date();
        filteredData = filteredData.filter(followUp => {
          const reminderTime = new Date(followUp?.REMINDER_DATE);
          // Check if follow-up is in the future or within the next 10 minutes
          return (
            reminderTime < now ||
            reminderTime.getTime() - now.getTime() <= 10 * 60 * 1000
          );
        });

        // Sort the filtered data based on REMINDER_TIME in ascending order
        filteredData.sort((a, b) => {
          const timeA = new Date(a.REMINDER_DATE).getTime();
          const timeB = new Date(b.REMINDER_DATE).getTime();
          return timeA - timeB;
        });

        // Set the alert data with the filtered data
        setAlertData(filteredData);
      }

      return filteredData;
    },
    onSuccess: data => {
      // Handle success if needed
    },
  });

  const {
    data: singleTeleData,
    isLoading: isSingleTelecallingLoading,
    refetch: refetchSingleTelecalling,
    isRefetching: isRefetchingSingleTelecalling,
  } = useQuery({
    queryKey: ['SingleTelecalling'],
    queryFn: async () => {
      const res = await apis.oneTelecalling(
        {
          VENDOR_ID: vendorId,
          filter_staff: userId,
        },
        controllerRef.current.signal,
      );
      if (res?.data) {
        fetchTodayFollowUps();
      }
      return res?.data?.data;
    },
    enabled: !!(vendorId && userId && controllerRef.current.signal),
    onCancel: () => {
      controllerRef.current.abort();
    },
  });

  const {mutate: refreshData, isPending: isRefreshingData} = useMutation({
    mutationFn: async payload => {
      const res = await apis.refreshTitle(payload);
      return res.data;
    },
    onSuccess: data => {
      if (data?.type === 'success') {
        showSuccessToast(data?.message);
        setRefresh(!refresh);
      } else {
        showErrorToast(data?.message);
      }
    },
  });
  useFocusEffect(
    React.useCallback(() => {
      if (firstTimeRef.current) {
        firstTimeRef.current = false;
      } else {
        refetchSingleTelecalling();
      }
      return () => {
        // Abort request when screen is unfocused
        controllerRef.current.abort();
      };
    }, [refresh, refetchSingleTelecalling, controllerRef]),
  );
  const requestMultiplePermissions = async () => {
    const callPhonePermissionStatus = await check(
      PERMISSIONS.ANDROID.CALL_PHONE,
    );
    const readCallLogPermissionStatus = await check(
      PERMISSIONS.ANDROID.READ_CALL_LOG,
    );

    if (
      callPhonePermissionStatus === RESULTS.GRANTED &&
      readCallLogPermissionStatus === RESULTS.GRANTED
    ) {
      // Both permissions are granted
    } else {
      // Request permissions that are not granted
      if (callPhonePermissionStatus !== RESULTS.GRANTED) {
        await request(PERMISSIONS.ANDROID.CALL_PHONE);
      }

      if (readCallLogPermissionStatus !== RESULTS.GRANTED) {
        await request(PERMISSIONS.ANDROID.READ_CALL_LOG);
      }
    }
  };
  useEffect(() => {
    requestMultiplePermissions();
  }, []);

  return (
    <BaseView>
      <MyAppLogo />
      <Loader
        loading={
          isSingleTelecallingLoading ||
          isRefetchingSingleTelecalling ||
          isRefreshingData
        }
      />
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={false} // Set this to true to show the loading indicator
            onRefresh={() => setRefresh(!refresh)}
          />
        }
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[1]}>
        <View>
          {!isAdmin && alertData?.length > 0 ? (
            <TouchableOpacity
              onPress={() => navigation.navigate(ROUTES.CONNECTED_NAVIGATAOR)}
              style={{
                ...appStyles.shadow,
                ...appStyles.row,
                margin: 16,
                backgroundColor: WHITE,
                borderRadius: 10,
                padding: 12,
                flex: 1,
                alignItems: 'flex-start',
              }}>
              <FastImage
                source={ALERT}
                style={{width: 60, height: 60}}
                resizeMode={FastImage.resizeMode.contain}
                containerStyle={{alignSelf: 'center'}}
              />
              <View style={{flex: 1, marginLeft: 12}}>
                <Text style={{...appStyles.title}}>Alert</Text>
                <Text style={{...appStyles.subTitle, fontSize: 15}}>
                  Follow up of {alertData[0]?.NAME?.split(' ')[0]} for{' '}
                  {dayjs(alertData[0]?.REMINDER_DATE).format('hh:mm a')}.
                </Text>
                <Text style={{...appStyles.subTitle, fontSize: 15}}>
                  {alertData[0]?.PHONE}
                </Text>
              </View>
            </TouchableOpacity>
          ) : null}

          <CustomButton
            title="Follow Ups"
            onPress={() => navigation.navigate(ROUTES.CONNECTED_NAVIGATAOR)}
            containerStyle={{
              alignSelf: 'flex-end',
              marginRight: 20,
            }}
            buttonStyle={{
              backgroundColor: SUCCESS_COLOR,
              padding: 4,
            }}
          />

          {!isAdmin ? (
            <View style={leadStyles.dialer}>
              <View
                style={{
                  flex: 1,
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                }}>
                <View>
                  {singleTeleData?.length > 0 ? (
                    <>
                      <Text fs={20} ff={PRIMARY_SEMIBOLD} color={SECONDARY}>
                        Dialer Active
                      </Text>
                      <Text color={SECONDARY}>1 Number to dial</Text>
                    </>
                  ) : (
                    <>
                      <Text fs={20} ff={PRIMARY_SEMIBOLD} color={ERROR_COLOR}>
                        Dialer Empty
                      </Text>
                      <Text color={ERROR_COLOR}>No Number to dial</Text>

                      <CustomButton
                        title="Refresh"
                        onPress={() =>
                          refreshData({
                            VENDOR_ID: vendorId,
                            STAFF_ID: userId,
                          })
                        }
                        buttonStyle={{
                          backgroundColor: SUCCESS_COLOR,
                          padding: 4,
                        }}
                      />
                    </>
                  )}
                </View>
                <TouchableOpacity
                  onPress={() => {
                    if (singleTeleData?.length > 0) {
                      RNImmediatePhoneCall.immediatePhoneCall(
                        `${singleTeleData[0]?.PHONE?.match(/\d{10}$/)[0]}`,
                      );
                      setTimeout(() => {
                        navigation.navigate(ROUTES.LEAD_AFTER_CALL_SCREEN, {
                          customerData: singleTeleData[0],
                          from: 'Telecalling',
                        });
                      }, 500);
                    } else {
                      showErrorToast('No Contacts To Dial!');
                    }
                  }}
                  style={{
                    ...appStyles.shadow,
                    borderRadius: 200,
                    backgroundColor: SUCCESS_COLOR,
                    justifyContent: 'center',
                    width: 70,
                    height: 70,
                    marginRight: 10,
                  }}>
                  <Icon
                    name={'phone-call'}
                    type={ICON_ORIGIN.FEATHER}
                    color={WHITE}
                    size={20}
                  />
                </TouchableOpacity>
              </View>
              {singleTeleData?.length > 0 ? (
                <View style={{flex: 1}}>
                  {singleTeleData[0]?.PHONE && (
                    <Text ff={PRIMARY_SEMIBOLD} fs={15} color={THEME_COLOR}>
                      {singleTeleData[0]?.PHONE}
                    </Text>
                  )}
                  {singleTeleData[0]?.NAME && (
                    <Text ff={PRIMARY_SEMIBOLD} fs={15} color={THEME_COLOR}>
                      {singleTeleData[0]?.NAME}
                    </Text>
                  )}

                  {singleTeleData[0]?.COMPANY && (
                    <Text ff={PRIMARY_SEMIBOLD} fs={15} color={THEME_COLOR}>
                      {`(${singleTeleData[0]?.COMPANY})`}
                    </Text>
                  )}
                  {singleTeleData[0]?.EMAIL && (
                    <View style={{...appStyles.row, flex: 1}}>
                      <Text
                        color={GRAY_COLOR}
                        style={{alignSelf: 'flex-start'}}>
                        Email:
                      </Text>
                      <Text ml={10} color={BLACK} style={{flex: 1}}>
                        {singleTeleData[0]?.EMAIL}
                      </Text>
                    </View>
                  )}
                  {singleTeleData[0]?.WEBSITE && (
                    <View style={{...appStyles.row, flex: 1}}>
                      <Text
                        color={GRAY_COLOR}
                        style={{alignSelf: 'flex-start'}}>
                        Website:
                      </Text>
                      <Text ml={10} color={BLACK} style={{flex: 1}}>
                        {singleTeleData[0]?.WEBSITE}
                      </Text>
                    </View>
                  )}
                  {singleTeleData[0]?.GST && (
                    <View style={{...appStyles.row, flex: 1}}>
                      <Text
                        color={GRAY_COLOR}
                        style={{alignSelf: 'flex-start'}}>
                        GST Number:
                      </Text>
                      <Text ml={10} color={BLACK} style={{flex: 1}}>
                        {singleTeleData[0]?.GST}
                      </Text>
                    </View>
                  )}
                  {singleTeleData[0]?.ADDRESS && (
                    <View style={{...appStyles.row, flex: 1}}>
                      <Text
                        color={GRAY_COLOR}
                        style={{alignSelf: 'flex-start'}}>
                        Address:
                      </Text>
                      <Text ml={10} color={BLACK} style={{flex: 1}}>
                        {singleTeleData[0]?.ADDRESS}
                      </Text>
                    </View>
                  )}
                  {singleTeleData[0]?.CITY && (
                    <View style={{...appStyles.row, flex: 1}}>
                      <Text
                        color={GRAY_COLOR}
                        style={{alignSelf: 'flex-start'}}>
                        City:
                      </Text>
                      <Text ml={10} color={BLACK} style={{flex: 1}}>
                        {singleTeleData[0]?.CITY}
                      </Text>
                    </View>
                  )}
                  {singleTeleData[0]?.STATE && (
                    <View style={{...appStyles.row, flex: 1}}>
                      <Text
                        color={GRAY_COLOR}
                        style={{alignSelf: 'flex-start'}}>
                        State:
                      </Text>
                      <Text ml={10} color={BLACK} style={{flex: 1}}>
                        {singleTeleData[0]?.STATE}
                      </Text>
                    </View>
                  )}
                  {singleTeleData[0]?.ZIPCODE && (
                    <View style={{...appStyles.row, flex: 1}}>
                      <Text
                        color={GRAY_COLOR}
                        style={{alignSelf: 'flex-start'}}>
                        Zipcode:
                      </Text>
                      <Text ml={10} color={BLACK} style={{flex: 1}}>
                        {singleTeleData[0]?.ZIPCODE}
                      </Text>
                    </View>
                  )}
                  {singleTeleData[0]?.COUNTRY &&
                    singleTeleData[0]?.COUNTRY != 0 && (
                      <View style={{...appStyles.row, flex: 1}}>
                        <Text
                          color={GRAY_COLOR}
                          style={{alignSelf: 'flex-start'}}>
                          Country:
                        </Text>
                        <Text ml={10} color={BLACK} style={{flex: 1}}>
                          {singleTeleData[0]?.COUNTRY == 1
                            ? 'India'
                            : singleTeleData[0]?.COUNTRY}
                        </Text>
                      </View>
                    )}
                </View>
              ) : null}
            </View>
          ) : null}
        </View>
      </ScrollView>
    </BaseView>
  );
};

export default DialerScreen;
