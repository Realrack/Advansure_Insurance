/* eslint-disable react-hooks/exhaustive-deps */
import React, {useEffect, useState} from 'react';
import BaseView from '../../components/baseView';
import Text from '../../components/customText';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ERROR_COLOR,
  PRIMARY_BOLD,
  PRIMARY_SEMIBOLD,
  SUCCESS_COLOR,
  THEME_COLOR,
  WHITE,
  appStyles,
} from '../../theme';
import {CheckBox, Icon} from '@rneui/themed';
import {
  ATTENDENCEIMAGE,
  EMPLOYEEATTENDENCEIMAGE,
  LEAVEIMAGE,
  MEETING,
  SALARY,
} from '../../images';
import {ICON_ORIGIN, STATUS} from '../../constants';
import {check, PERMISSIONS, request, RESULTS} from 'react-native-permissions';
import Geolocation from 'react-native-geolocation-service';
import MyAppLogo from '../../components/myLogo';
import {useFocusEffect} from '@react-navigation/native';
import {ROUTES} from '../../navigation/routes';
import {useUserStore} from '../../store/useUserStore';
import {STORAGE_KEYS, getData} from '../../service/local_storage';
import Loader from '../../components/loader';
import {showErrorToast, showSuccessToast} from '../../utils/ToastManager';
import dayjs from 'dayjs';
import {openImagePicker} from '../../utils/ImageOptions';
import CustomInput from '../../components/customInput';
import {RefreshControl} from 'react-native';
import {CustomSwipeButton} from '../../components/customSwipeButton';
import {Card} from '../../components/homeCard';
import {useAppStore} from '../../store/useAppStore';
import {useQuery} from '@tanstack/react-query';
import {apis} from '../../service/api';
import notifee from '@notifee/react-native';
import {filter} from 'lodash';
import HomeNoticeBoardSlider from './homeNoticeBoardSlider';
import messaging from '@react-native-firebase/messaging';
import FastImage from 'react-native-fast-image';

const HomeScreen = () => {
  const [locLat, setLocLat] = useState(null);
  const [locLong, setLocLong] = useState(null);
  const [loginData, setLoginData] = useState({});
  const [checkIn, setCheckIn] = useState(false);
  const [checkOut, setCheckOut] = useState(0);
  const [workingMinutes, setWorkingMinutes] = useState('');
  const [workingHours, setWorkingHours] = useState('');
  const progressBarArray = Array.from({length: workingHours});
  const dashBoardData = useUserStore(s => s.dashBoardData);
  const getDashBoardData = useUserStore(s => s.getDashBoardData);
  const checkInEmployee = useUserStore(s => s.checkIn);
  const checkOutEmployee = useUserStore(s => s.checkOut);
  const earlyOutEmployee = useUserStore(s => s.earlyOut);
  const earlyOutStatus = useUserStore(s => s.earlyOutStatus);
  const checkInStatus = useUserStore(s => s.checkInStatus);
  const checkOutStatus = useUserStore(s => s.checkOutStatus);
  const [inSelfie, setInSelfie] = useState(null);
  const [outSelfie, setOutSelfie] = useState(null);
  const [inSelfieParams, setInSelfieParams] = useState(null);
  const [outSelfieParams, setOutSelfieParams] = useState(null);
  const [earlyOutReason, setEarlyOutReason] = useState(null);
  const [refresh, setRefresh] = useState(false);
  const [todayData, setTodayData] = useState(null);
  const firstTimeRef = React.useRef(true);
  const isAdmin = useAppStore(s => s.isAdmin);
  const userId = useAppStore(s => s.userId);
  const vendorId = useAppStore(s => s.vendorId);
  const setIsHr = useAppStore(s => s.setIsHr);
  const setMyEmployees = useAppStore(s => s.setMyEmployees);
  const setIsMeetingOTP = useAppStore(s => s.setIsMeetingOTP);
  const currentDate = dayjs(); // Get current date
  const firstDayOfMonth = currentDate.startOf('month').format('YYYY-MM-DD'); // First day of the current month
  const lastDayOfMonth = currentDate.endOf('month').format('YYYY-MM-DD');
  const setSalesStatus = useAppStore(s => s.setSalesStatus);
  const [checked, setChecked] = useState(false);
  const currentTime = dayjs();
  const validOutTime = dayjs(loginData?.employer_valid_out, 'HH:mm');
  const checkInTime = dayjs(todayData?.check_in_time);
  const setIsMeetingManager = useAppStore(s => s.setIsMeetingManager);
  const isMeetingManager = useAppStore(s => s.isMeetingManager);
  const isTeamLeader = useAppStore(s => s.isTeamLeader);
  const setIsTeamLeader = useAppStore(s => s.setIsTeamLeader);

  const getLocation = () => {
    Geolocation.getCurrentPosition(
      position => {
        const {latitude, longitude} = position.coords;
        setLocLat(latitude);
        setLocLong(longitude);
      },
      error => {},
      {enableHighAccuracy: true, timeout: 30000, maximumAge: 1000},
    );
  };
  const requestLocationPermission = async () => {
    const locPermissionStatus = await check(
      PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
    );
    if (locPermissionStatus === RESULTS.GRANTED) {
      // You have permission to access location
      getLocation();
    } else if (locPermissionStatus === RESULTS.DENIED) {
      const requestStatus = await request(
        PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
      );

      if (requestStatus === RESULTS.GRANTED) {
        getLocation();
      }
    }
    await notifee.requestPermission();
  };

  useEffect(() => {
    requestLocationPermission();
    getData(STORAGE_KEYS.LOGIN_DATA)
      .then(retrievedData => {
        if (retrievedData) {
          setLoginData(retrievedData);
          // Function to parse time strings into Date objects
          const parseTime = timeString => {
            const [hours, minutes] = timeString.split(':').map(Number);
            const date = new Date();
            date.setHours(hours, minutes, 0, 0);
            return date;
          };
          // Parse the input times
          const inDate = parseTime(retrievedData?.employer_valid_in);
          const outDate = parseTime(retrievedData?.employer_valid_out);
          // Calculate the difference in milliseconds
          const diffInMilliseconds = outDate - inDate;
          // Convert the difference to minutes
          const diffInMinutes = diffInMilliseconds / (1000 * 60);
          setWorkingMinutes(diffInMinutes);
          setWorkingHours(
            parseInt(retrievedData?.employer_valid_out) -
              parseInt(retrievedData?.employer_valid_in),
          );

          getDashBoardData({user_id: retrievedData?.employer_id}).then(res => {
            if (res?.data?.data) {
              if (res?.data?.data?.check_in_time) {
                setCheckIn(true);
                setCheckOut(1);
              }
              if (res?.data?.data?.check_out_time) {
                setCheckIn(true);
                setCheckOut(2);
              }
              setTodayData(res?.data?.data);
              setIsHr(res?.data?.data?.myemployeeids || isAdmin ? true : false);
              setMyEmployees(res?.data?.data?.myemployeeids);
              setIsMeetingOTP(
                res?.data?.data?.is_meeting_otp == '0' ? false : true,
              );
            }
          });
        } else {
        }
      })
      .catch(error => {});
  }, [refresh]);

  const {
    data: NotificationData,
    isLoading: notificationsLoading,
    refetch: refetchNotifications,
  } = useQuery({
    queryKey: ['HomeNotifications'],
    queryFn: async () => {
      const res = await apis.adminNotifications({
        receiver_id: loginData?.employer_id,
      });

      const notifications = res?.data?.data;

      // Filter notifications to only include those created within the last 24 hours
      const filteredNotifications = notifications.filter(notification => {
        const createdAt = dayjs(notification.created_at);
        const now = dayjs();
        return now.diff(createdAt, 'hour') <= 24;
      });

      return filteredNotifications;
    },
    enabled: !!(loginData?.employer_id && dashBoardData),
  });

  useEffect(() => {
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      // console.log('Message received', remoteMessage);
      refetchNotifications();
    });

    return unsubscribe;
  }, []);

  const {isLoading, refetch} = useQuery({
    queryKey: ['CRMDashboard'],
    queryFn: async () => {
      const res = await apis.crmDashboard({
        VENDOR_ID: vendorId,
        STAFF_ID: userId,
        DATE_FROM: firstDayOfMonth,
        DATE_TO: lastDayOfMonth,
      });

      setSalesStatus(res?.data?.data?.vendor_details[0]?.CRM_SELES == 1);
      setIsMeetingManager(
        res?.data?.data?.staff_permissions?.includes('meetings') || isAdmin
          ? true
          : false,
      );
      setIsTeamLeader(res?.data?.data?.isTeamLeader === 1 ? true : false);
      return res.data;
    },
    enabled: !!(vendorId && userId && isAdmin),
  });

  useFocusEffect(
    React.useCallback(() => {
      if (firstTimeRef.current) {
        firstTimeRef.current = false;
      } else if (vendorId) {
        refetch();
      }
    }, [refresh, refetch, vendorId]),
  );

  const onCheckIn = () => {
    if (loginData?.attendance_image === '1') {
      if (locLat && locLong && inSelfieParams) {
        const formData = new FormData();
        formData.append('user_id', loginData?.employer_id);
        formData.append('in_lat', locLat);
        formData.append('in_long', locLong);
        formData.append('in_type', '0');
        formData.append('company', loginData?.company_id);
        formData.append('photo', {
          uri: inSelfieParams?.uri,
          type: inSelfieParams?.type,
          name: inSelfieParams?.fileName,
        });
        checkInEmployee(formData).then(response => {
          if (response?.data?.message === 'SUCCESS') {
            showSuccessToast('CheckIn successfully.');
            setCheckIn(true);
            setCheckOut(1);
            setInSelfie(null);
            setRefresh(!refresh);
          } else if (response?.data?.message === 'FALSE') {
            showErrorToast('Already checked in for today!');
          }
        });
      } else if (locLat === null && locLong === null) {
        showErrorToast('Unable to fetch your location');
      } else if (inSelfieParams === null) {
        showErrorToast('Click your selfie first');
      }
    } else if (loginData?.attendance_image === '0') {
      if (locLat && locLong) {
        const formData = new FormData();
        formData.append('user_id', loginData?.employer_id);
        formData.append('in_lat', locLat);
        formData.append('in_long', locLong);
        formData.append('in_type', '0');
        formData.append('company', loginData?.company_id);
        checkInEmployee(formData).then(response => {
          if (response?.data?.message === 'SUCCESS') {
            showSuccessToast('CheckIn successfully.');
            setCheckIn(true);
            setCheckOut(1);
            setInSelfie(null);
            setRefresh(!refresh);
          } else if (response?.data?.message === 'FALSE') {
            showErrorToast('Already checked in for today!');
          }
        });
      } else if (locLat === null && locLong === null) {
        showErrorToast('Unable to fetch your location');
      }
    }
  };
  const onCheckOut = () => {
    if (loginData?.attendance_image === '1') {
      if (locLat && locLong && outSelfieParams) {
        const formData = new FormData();
        formData.append('user_id', loginData?.employer_id);
        formData.append('out_lat', locLat);
        formData.append('out_long', locLong);
        formData.append('out_type', '0');
        formData.append('company', loginData?.company_id);
        formData.append('photo', {
          uri: outSelfieParams?.uri,
          type: outSelfieParams?.type,
          name: outSelfieParams?.fileName,
        });

        checkOutEmployee(formData).then(response => {
          if (response?.data?.message === 'SUCCESS') {
            showSuccessToast('CheckOut successfully');
            setCheckOut(2);
            setRefresh(!refresh);
          } else if (response?.data?.message === 'FALSE') {
            showErrorToast('Error Checking Out!');
          }
        });
      } else if (locLat === null && locLong === null) {
        showErrorToast('Unable to fetch your location');
      } else if (outSelfieParams === null) {
        showErrorToast('Click your selfie first');
      }
    } else if (loginData?.attendance_image === '0') {
      if (locLat && locLong) {
        const formData = new FormData();
        formData.append('user_id', loginData?.employer_id);
        formData.append('out_lat', locLat);
        formData.append('out_long', locLong);
        formData.append('out_type', '0');
        formData.append('company', loginData?.company_id);

        checkOutEmployee(formData).then(response => {
          if (response?.data?.message === 'SUCCESS') {
            showSuccessToast('CheckOut successfully');
            setCheckOut(2);
            setRefresh(!refresh);
          } else if (response?.data?.message === 'FALSE') {
            showErrorToast('Error Checking Out!');
          }
        });
      } else if (locLat === null && locLong === null) {
        showErrorToast('Unable to fetch your location');
      }
    }
  };
  const onEarlyOut = () => {
    if (loginData?.attendance_image === '1') {
      if (locLat && locLong && outSelfieParams && earlyOutReason) {
        const formData = new FormData();
        formData.append('user_id', loginData?.employer_id);
        formData.append('out_lat', locLat);
        formData.append('out_long', locLong);
        formData.append('out_type', '0');
        formData.append('company', loginData?.company_id);
        formData.append('comments', earlyOutReason);
        formData.append('away_type', '0');
        formData.append('photo', {
          uri: outSelfieParams?.uri,
          type: outSelfieParams?.type,
          name: outSelfieParams?.fileName,
        });

        earlyOutEmployee(`earlyout/${loginData?.company_id}`, formData).then(
          response => {
            if (response?.data?.message === 'SUCCESS') {
              showSuccessToast('Early CheckOut successfully');
              setCheckOut(2);
              setRefresh(!refresh);
            } else if (response?.data?.message === 'FALSE') {
              showErrorToast('Error Checking Out!');
            }
          },
        );
      } else if (locLat === null && locLong === null) {
        showErrorToast('Unable to fetch your location');
      } else if (outSelfieParams === null) {
        showErrorToast('Click your selfie first');
      } else if (earlyOutReason === null) {
        showErrorToast('Enter your early out reason');
      }
    } else if (loginData?.attendance_image === '0') {
      if (locLat && locLong && earlyOutReason) {
        const formData = new FormData();
        formData.append('user_id', loginData?.employer_id);
        formData.append('out_lat', locLat);
        formData.append('out_long', locLong);
        formData.append('out_type', '0');
        formData.append('company', loginData?.company_id);
        formData.append('comments', earlyOutReason);
        formData.append('away_type', '0');
        earlyOutEmployee(`earlyout/${loginData?.company_id}`, formData).then(
          response => {
            if (response?.data?.message === 'SUCCESS') {
              showSuccessToast('Early CheckOut successfully');
              setCheckOut(2);
              setRefresh(!refresh);
            } else if (response?.data?.message === 'FALSE') {
              showErrorToast('Error Checking Out!');
            }
          },
        );
      } else if (locLat === null && locLong === null) {
        showErrorToast('Unable to fetch your location');
      } else if (earlyOutReason === null) {
        showErrorToast('Enter your early out reason');
      }
    }
  };
  const loading =
    checkInStatus === STATUS.FETCHING ||
    checkOutStatus === STATUS.FETCHING ||
    earlyOutStatus === STATUS.FETCHING ||
    isLoading ||
    notificationsLoading;
  const toggleCheckbox = () => {
    setChecked(!checked);
  };
  const checkedIcon = () => (
    <Icon name="check-box" type="material" color={THEME_COLOR} size={24} />
  );
  const unCheckedIcon = () => (
    <Icon
      name="check-box-outline-blank"
      type="material"
      color={THEME_COLOR}
      size={24}
    />
  );

  const isEarlyOut =
    currentTime.isBefore(validOutTime) ||
    currentTime.diff(checkInTime, 'minutes') < workingMinutes;

  const myArr = [
    {
      id: 1,
      title: 'Attendance',
      routesData: {
        employee_id: loginData?.employer_id,
        title: 'Check your attendance here',
        user: 'Employee',
      },
      route: ROUTES.ATTENDANCE_SCREEN,
      icon: ATTENDENCEIMAGE,
      isVisible: true,
    },
    {
      id: 2,
      title: 'Leaves',
      routesData: '',
      route: ROUTES.LEAVE_SCREEN,
      icon: LEAVEIMAGE,
      isVisible: true,
    },
    {
      id: 3,
      title: 'Salary',
      routesData: '',
      route: ROUTES.SALARY_SCREEN,
      icon: SALARY,
      isVisible: true,
    },
    {
      id: 4,
      title: 'Team Attendance',
      routesData: {loginData: loginData},
      route: ROUTES.SHOW_EMPLOYEE_STATUS_SCREEN,
      icon: EMPLOYEEATTENDENCEIMAGE,
      isVisible:
        dashBoardData !== undefined &&
        dashBoardData !== null &&
        (loginData?.employer_position_id === 'admin' ||
          dashBoardData?.myemployeeids !== null),
    },
    {
      id: 5,
      title: 'Meetings',
      routesData: '',
      route: ROUTES.MEETINGS_NAVIGATOR,
      icon: MEETING,
      isVisible: true,
    },
  ];
  const VisibleData = filter(myArr, i => i.isVisible);

  return (
    <BaseView>
      <MyAppLogo />
      <Loader loading={loading} />
      <ScrollView
        contentContainerStyle={{...appStyles.scrollStyle, padding: 0}}
        refreshControl={
          <RefreshControl
            refreshing={false} // Set this to true to show the loading indicator
            onRefresh={() => {
              setRefresh(!refresh);
              refetchNotifications();
            }}
          />
        }
        showsVerticalScrollIndicator={false}>
        <View style={{padding: 12}}>
          <Text style={appStyles.title} ml={15} mt={20}>
            Hello👋, {loginData?.employer_name}
          </Text>
          {NotificationData && NotificationData?.length > 0 ? (
            <HomeNoticeBoardSlider noticeData={NotificationData} />
          ) : null}
          <View style={styles.mainContainer}>
            <Text style={styles.todayHeadline}>Your Today Report</Text>
            <View style={styles.accuracyContainer}>
              {progressBarArray.map((item, index) => (
                <Icon
                  key={index.toString()}
                  name="rectangle"
                  type={ICON_ORIGIN.MATERIAL_COMMUNITY}
                  color={
                    index < todayData?.working_hours
                      ? SUCCESS_COLOR
                      : ERROR_COLOR
                  }
                  iconStyle={[
                    styles.iconStyle,
                    {width: progressBarArray?.length > 9 ? 22 : 30},
                  ]}
                />
              ))}
            </View>
            <View style={styles.timeContainer}>
              <View style={appStyles.rowSpread}>
                <View>
                  <Text style={styles.timeText}>Check In Time</Text>
                  <Text style={styles.timeText}>
                    {loginData?.employer_valid_in}
                  </Text>
                </View>
                <View>
                  <Text style={styles.timeText}>Check Out Time</Text>
                  <Text style={styles.timeText}>
                    {loginData?.employer_valid_out}
                  </Text>
                </View>
              </View>
              <View style={[appStyles.rowSpread, {marginHorizontal: 10}]}>
                <Icon
                  name="clock-time-ten-outline"
                  type={ICON_ORIGIN.MATERIAL_COMMUNITY}
                  size={55}
                  color={THEME_COLOR}
                />
                <View style={styles.borderView} />

                <Icon
                  name="clock-time-six-outline"
                  type={ICON_ORIGIN.MATERIAL_COMMUNITY}
                  size={55}
                  color={THEME_COLOR}
                />
              </View>

              {(todayData?.check_in_time || todayData?.check_out_time) && (
                <View style={appStyles.rowSpread}>
                  {todayData?.check_in_time && (
                    <View>
                      <Text style={styles.timeText}>Today In Time</Text>
                      <Text
                        style={styles.timeText}
                        color={
                          dayjs(todayData?.check_in_time).format('HH:mm') ===
                          loginData?.employer_valid_in
                            ? SUCCESS_COLOR
                            : dayjs(todayData?.check_in_time).format('HH:mm') >
                              loginData?.employer_valid_in
                            ? ERROR_COLOR
                            : SUCCESS_COLOR
                        }>
                        {dayjs(todayData?.check_in_time).format('HH:mm')}
                      </Text>
                    </View>
                  )}
                  {todayData?.check_out_time && (
                    <View>
                      <Text style={styles.timeText}>Today Out Time</Text>
                      <Text
                        style={styles.timeText}
                        color={
                          dayjs(todayData?.check_out_time).format('HH:mm') ===
                          loginData?.employer_valid_out
                            ? SUCCESS_COLOR
                            : dayjs(todayData?.check_out_time).format('HH:mm') >
                              loginData?.employer_valid_out
                            ? SUCCESS_COLOR
                            : ERROR_COLOR
                        }>
                        {dayjs(todayData?.check_out_time).format('HH:mm')}
                      </Text>
                    </View>
                  )}
                </View>
              )}
            </View>

            {loginData?.attendance_image === '1' && checkOut !== 2 ? (
              <TouchableOpacity
                onPress={() =>
                  !checkIn
                    ? openImagePicker(setInSelfie, setInSelfieParams)
                    : openImagePicker(setOutSelfie, setOutSelfieParams)
                }
                style={{alignSelf: 'center', marginTop: -10, marginBottom: 10}}>
                <FastImage
                  source={{
                    uri: outSelfie
                      ? outSelfie
                      : inSelfie
                      ? inSelfie
                      : 'https://media.licdn.com/dms/image/C560BAQHeHiRoB0F1EA/company-logo_200_200/0/1630665712261/s_e_l_f_i_e_logo?e=2147483647&v=beta&t=HBRFTf5nfwXYg92hVj3txiXr6ZWY5IKjrqh5oAY12lk',
                  }}
                  style={{width: 150, height: 150, borderRadius: 10}}
                />
              </TouchableOpacity>
            ) : null}

            {!checkIn && (
              <CustomSwipeButton
                title={'Swipe right to check-in'}
                isLeft={true}
                onSuccess={() => {
                  onCheckIn();
                }}
                shouldResetAfterSuccess={true}
              />
            )}
            {checkOut === 2 && (
              <Text
                ta={'center'}
                fs={18}
                mt={10}
                mb={10}
                color={THEME_COLOR}
                ff={PRIMARY_BOLD}>
                Attendance completed for today.
              </Text>
            )}

            {checkOut === 1 && (
              <>
                {isEarlyOut && (
                  <>
                    <CheckBox
                      title="Early Checkout?"
                      checked={checked}
                      onPress={toggleCheckbox}
                      containerStyle={styles.checkContainerStyle}
                      checkedIcon={checkedIcon()}
                      uncheckedIcon={unCheckedIcon()}
                      titleProps={{
                        style: {
                          color: THEME_COLOR,
                          fontSize: 18,
                          fontFamily: PRIMARY_SEMIBOLD,
                          marginLeft: 20,
                        },
                      }}
                    />
                    {checked && (
                      <CustomInput
                        placeholder="Why Early Checkout?"
                        value={earlyOutReason}
                        onChangeText={txt => setEarlyOutReason(txt)}
                        inputContainerStyle={{
                          borderWidth: 1,
                          paddingHorizontal: 20,
                        }}
                        containerStyle={{
                          paddingHorizontal: 25,
                        }}
                      />
                    )}
                  </>
                )}
                {isEarlyOut ? (
                  <CustomSwipeButton
                    title={'Swipe left for early-out'}
                    isLeft={false}
                    onSuccess={() => {
                      onEarlyOut();
                    }}
                    shouldResetAfterSuccess={true}
                  />
                ) : (
                  <CustomSwipeButton
                    title={'Swipe left to check-out'}
                    isLeft={false}
                    onSuccess={() => {
                      onCheckOut();
                    }}
                    shouldResetAfterSuccess={true}
                  />
                )}
              </>
            )}
          </View>
        </View>
        <FlatList
          data={VisibleData}
          numColumns={2}
          renderItem={({item, index}) => (
            <Card
              loginData={loginData}
              key={item?.id}
              item={item}
              index={index}
              length={VisibleData?.length - 1}
              isMeetingManager={isMeetingManager ?? false}
            />
          )}
          ItemSeparatorComponent={<View style={{height: 16}} />}
          columnWrapperStyle={{justifyContent: 'space-between'}}
          contentContainerStyle={{flexGrow: 1, padding: 12, paddingTop: -0}}
        />
      </ScrollView>
    </BaseView>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    ...appStyles.shadow,
    backgroundColor: WHITE,
    borderRadius: 10,
    marginVertical: 10,
    paddingBottom: 10,
  },
  accuracyContainer: {
    ...appStyles.rowCenter,
    paddingHorizontal: 10,
  },
  iconStyle: {
    height: 18,
  },
  todayHeadline: {
    ...appStyles.title,
    backgroundColor: THEME_COLOR,
    color: WHITE,
    padding: 2,
    marginBottom: 3,
    textAlign: 'center',
    verticalAlign: 'middle',
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  checkContainerStyle: {
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 0,
    marginTop: -10,
  },

  timeContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },

  borderView: {
    height: 2,
    flex: 1,
    backgroundColor: THEME_COLOR,
    alignSelf: 'center',
  },
  timeText: {
    textAlign: 'center',
    fontSize: 12,
    fontFamily: PRIMARY_BOLD,
  },
  card: {
    ...appStyles.shadow,
    ...appStyles.center,
    backgroundColor: WHITE,
    flex: 1,
    borderRadius: 10,
    padding: 12,
  },
  renderContent: {
    marginHorizontal: 2,
    marginTop: 6,
  },
});
export default HomeScreen;
