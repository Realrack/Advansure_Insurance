import React, {useEffect, useState} from 'react';
import BaseView from '../../../components/baseView';
import BackButton from '../../../components/backButton';
import {ScrollView, TouchableOpacity, View} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import {PersonalDetailItem} from '../../../components/personalDetailItem';
import dayjs from 'dayjs';
import {StyleSheet} from 'react-native';
import {
  BLACK,
  ERROR_COLOR,
  GRAY_COLOR,
  PRIMARY,
  PRIMARY_BOLD,
  PRIMARY_MEDIUM,
  PRIMARY_SEMIBOLD,
  SUCCESS_COLOR,
  TEXT_COLOR_SECONDARY,
  THEME_COLOR,
  WHITE,
  WINDOW_WIDTH,
  appStyles,
} from '../../../theme';
import {CheckBox, Dialog, Icon} from '@rneui/themed';
import {Controller, useForm} from 'react-hook-form';
import CustomInput from '../../../components/customInput';
import Text from '../../../components/customText';
import {useMutation, useQuery} from '@tanstack/react-query';
import {apis} from '../../../service/api';
import Loader from '../../../components/loader';
import {CustomSwipeButton} from '../../../components/customSwipeButton';
import Geolocation from 'react-native-geolocation-service';
import {PERMISSIONS, RESULTS, check, request} from 'react-native-permissions';
import {showErrorToast, showSuccessToast} from '../../../utils/ToastManager';
import {ICON_ORIGIN} from '../../../constants';
import CustomButton from '../../../components/customButton';
import {useAppStore} from '../../../store/useAppStore';
import DatePicker from 'react-native-modal-datetime-picker';
import {size, map} from 'lodash';

const MeetingDetailScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {meetingData, loginData} = route.params;
  const [checked, setChecked] = useState(0);
  const [reSchedule, setReschedule] = useState(false);
  const toggleSchedule = () => setReschedule(!reSchedule);
  const [isLoading, setIsLoading] = useState(false);
  const [openDatePicker, setOpenDatePicker] = useState(false);
  const [meetingTime, setMeetingTime] = useState(null);
  const [locLat, setLocLat] = useState(null);
  const [locLong, setLocLong] = useState(null);
  const [OTP, setOTP] = useState(null);
  const [isModalVisible, setModalVisible] = useState(false);
  const isMeetingOTP = useAppStore(s => s.isMeetingOTP);
  const toggleModal = () => {
    setModalVisible(!isModalVisible);
  };

  const {data: meetingDetails} = useQuery({
    queryKey: ['MeetingDetailData'],
    queryFn: async () => {
      const res = await apis.getMeetingDataById({
        user_id: loginData?.employer_id,
        company_id: meetingData?.COMPANY_ID,
        meeting_id:
          meetingData?.RE_SCHEDULE == '1'
            ? meetingData?.RE_SCHEDULE_MEETING_ID
            : meetingData?.ID,
      });
      return res?.data?.data;
    },
    enabled: !!loginData,
  });

  const [MeetingData] = useState({
    remarks: null,
  });
  const {control, getValues} = useForm({
    defaultValues: MeetingData,
  });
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
    setIsLoading(true);
    const permissionStatus = await check(
      PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
    );
    if (permissionStatus === RESULTS.GRANTED) {
      // You have permission to access location
      getLocation();
      setIsLoading(false);
    } else if (permissionStatus === RESULTS.DENIED) {
      const requestStatus = await request(
        PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
      );

      if (requestStatus === RESULTS.GRANTED) {
        getLocation();
        setIsLoading(false);
      } else {
      }
      setIsLoading(false);
    }
  };
  useEffect(() => {
    requestLocationPermission();
  }, []);
  const toggleCheckbox = index => {
    setChecked(index);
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

  const {mutate: rescheduleMeeting, isPending: isRescheduling} = useMutation({
    mutationFn: async payload => {
      const res = await apis.addMeeting(payload);
      return res.data;
    },
    onSuccess: data => {
      if (data?.success) {
        showSuccessToast(data?.message);
        navigation.goBack();
      } else {
        showErrorToast(data?.message);
      }
    },
  });

  const {mutate: markMeetingPending, isPending: isMarkingPending} = useMutation(
    {
      mutationFn: async payload => {
        const res = await apis.markMeetingPending(payload);
        return res.data;
      },
      onSuccess: successData => {
        if (successData?.success) {
          if (reSchedule) {
            const params = {
              company_id: meetingData?.COMPANY_ID,
              user_id: meetingData?.USER_ID,
              client_mobile: meetingData?.CLIENT_MOBILE,
              client_name: meetingData?.CLIENT_NAME,
              schedule_date: dayjs(meetingTime).format('YYYY-MM-DD HH:mm:ss'),
              company_name: meetingData?.COMPANY_NAME,
              service_name: meetingData?.SERVICE_NAME,
              address: meetingData?.ADDRESS,
              assigned_staff_id: meetingData?.ASSIGNED_STAFF_ID,
              is_reshedule: '1',
              reschedule_meeting_id:
                meetingData?.RE_SCHEDULE == '1'
                  ? meetingData?.RE_SCHEDULE_MEETING_ID
                  : meetingData?.ID,
              hide_meeting_id: meetingData?.ID,
            };
            rescheduleMeeting(params);
          } else {
            showSuccessToast(successData?.message);
            navigation.goBack();
          }
        } else {
          showErrorToast(successData?.message);
        }
      },
    },
  );
  const {mutate: startMeeting, isPending: isStarting} = useMutation({
    mutationFn: async payload => {
      const res = await apis.startMeeting(payload);
      return res.data;
    },
    onSuccess: successData => {
      if (successData?.success) {
        showSuccessToast(successData?.message);
        navigation.goBack();
      } else {
        showErrorToast(successData?.message);
      }
    },
  });
  const {mutate: markMeetingCompleted, isPending: isMarkingCompleted} =
    useMutation({
      mutationFn: async payload => {
        const res = await apis.endMeeting(payload);
        return res.data;
      },
      onSuccess: successData => {
        if (successData?.success) {
          if (reSchedule) {
            const params = {
              company_id: meetingData?.COMPANY_ID,
              user_id: meetingData?.USER_ID,
              client_mobile: meetingData?.CLIENT_MOBILE,
              client_name: meetingData?.CLIENT_NAME,
              schedule_date: dayjs(meetingTime).format('YYYY-MM-DD HH:mm:ss'),
              company_name: meetingData?.COMPANY_NAME,
              service_name: meetingData?.SERVICE_NAME,
              address: meetingData?.ADDRESS,
              assigned_staff_id: meetingData?.ASSIGNED_STAFF_ID,
              is_reshedule: '1',
              reschedule_meeting_id:
                meetingData?.RE_SCHEDULE == '1'
                  ? meetingData?.RE_SCHEDULE_MEETING_ID
                  : meetingData?.ID,
              hide_meeting_id: meetingData?.ID,
            };
            rescheduleMeeting(params);
          } else {
            showSuccessToast(successData?.message);
            navigation.goBack();
          }
        } else {
          showErrorToast(successData?.message);
        }
      },
    });
  const {mutate, isPending} = useMutation({
    mutationFn: async () => {
      const res = await apis.sendOtpToClient({
        mobile: meetingData?.CLIENT_MOBILE,
      });
      return res.data;
    },
    onSuccess: successData => {
      if (successData?.success) {
        showSuccessToast(successData?.message);
        setModalVisible(true);
      } else {
        showErrorToast(successData?.message);
      }
    },
  });

  const onStart = () => {
    const payload = {
      meeting_id: meetingData?.ID,
      lat: locLat,
      long: locLong,
      user_id: loginData?.employer_id,
    };
    startMeeting(payload);
  };

  const onPending = () => {
    if (reSchedule && !meetingTime) {
      showErrorToast('Reschedule time is required!');
    } else {
      const payload = {
        meeting_id: meetingData?.ID,
        lat: locLat,
        long: locLong,
        client_mobile: meetingData?.CLIENT_MOBILE,
        client_name: meetingData?.CLIENT_NAME,
        remarks: getValues('remarks'),
      };
      markMeetingPending(payload);
    }
  };

  const onComplete = () => {
    if (reSchedule && !meetingTime) {
      showErrorToast('Reschedule time is required!');
    } else if (isMeetingOTP && (!OTP || OTP.length < 6)) {
      showErrorToast('Enter 6 digit OTP first!');
    } else {
      const payload = {
        otp: OTP,
        meeting_id: meetingData?.ID,
        lat: locLat,
        long: locLong,
        client_mobile: meetingData?.CLIENT_MOBILE,
        client_name: meetingData?.CLIENT_NAME,
        remarks: getValues('remarks'),
        is_meeting_otp: isMeetingOTP,
      };
      markMeetingCompleted(payload);
    }
  };

  const onResend = () => {
    mutate();
    setOTP(null);
  };

  return (
    <BaseView>
      <BackButton title={'Meeting Details'} />
      <ScrollView contentContainerStyle={styles.contentContainerStyle}>
        <Loader
          loading={
            isLoading ||
            isMarkingPending ||
            isPending ||
            isStarting ||
            isMarkingCompleted ||
            isRescheduling
          }
        />
        <View>
          {meetingData?.RE_SCHEDULE == '1' ? (
            <PersonalDetailItem
              title={'Parent Meeting Id'}
              titleColor={BLACK}
              value={`#${
                meetingData?.RE_SCHEDULE == '1'
                  ? meetingData?.RE_SCHEDULE_MEETING_ID
                  : meetingData?.ID
              }`}
            />
          ) : null}
          {/* <PersonalDetailItem
            title={'Meeting Id'}
            titleColor={BLACK}
            value={`#${meetingData?.ID}`}
          /> */}
          <PersonalDetailItem
            title={'Client Name'}
            titleColor={BLACK}
            value={meetingData?.CLIENT_NAME}
          />
          <PersonalDetailItem
            title={'Client Mob. No.'}
            titleColor={BLACK}
            value={meetingData?.CLIENT_MOBILE}
          />
          {meetingData?.COMPANY_NAME ? (
            <PersonalDetailItem
              title={'Company Name'}
              titleColor={BLACK}
              value={meetingData?.COMPANY_NAME}
            />
          ) : null}
          {meetingData?.ADDRESS ? (
            <PersonalDetailItem
              title={'Location'}
              titleColor={BLACK}
              value={meetingData?.ADDRESS}
            />
          ) : null}
          {meetingData?.SERVICE_NAME ? (
            <PersonalDetailItem
              title={'Service'}
              titleColor={BLACK}
              value={meetingData?.SERVICE_NAME}
            />
          ) : null}

          <View
            style={{
              ...appStyles.shadow,
              marginHorizontal: -16,
              backgroundColor: WHITE,
              marginVertical: 16,
              padding: 12,
            }}>
            <View
              style={{
                ...appStyles.rowCenter,
                marginVertical: 16,
              }}>
              {meetingData?.status === 'schedule' ? (
                <View style={{flex: 1}}>
                  <Text
                    ta={'center'}
                    fs={20}
                    ff={PRIMARY_BOLD}
                    mb={20}
                    color={SUCCESS_COLOR}>
                    Start Meeting
                  </Text>

                  <CustomSwipeButton
                    title={'Swipe to start the meeting'}
                    isLeft={true}
                    onSuccess={onStart}
                    shouldResetAfterSuccess={true}
                  />
                  <CheckBox
                    title="Re-Schedule this meeeting"
                    checked={reSchedule}
                    onPress={toggleSchedule}
                    containerStyle={{
                      ...styles.checkContainerStyle,
                      marginVertical: 20,
                    }}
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
                  {reSchedule ? (
                    <View>
                      <TouchableOpacity
                        style={{marginTop: 16}}
                        onPress={() => {
                          setOpenDatePicker(true);
                        }}>
                        <Controller
                          control={control}
                          rules={{
                            required: false,
                          }}
                          render={({field: {onChange, onBlur, value}}) => (
                            <CustomInput
                              value={
                                meetingTime &&
                                dayjs(meetingTime).format(
                                  'DD MMM, YYYY hh:mm a',
                                )
                              }
                              editable={false}
                              onChangeText={onChange}
                              placeholder="Meeting Time"
                              inputContainerStyle={styles.inputContainerStyle}
                              containerStyle={{zIndex: 1}}
                              leftIcon={{
                                type: 'ant-design',
                                name: 'calendar',
                                size: 18,
                                color: GRAY_COLOR,
                              }}
                            />
                          )}
                          name="name"
                          defaultValue=""
                        />
                      </TouchableOpacity>
                      <CustomButton
                        // loading={isRescheduling}
                        title={'Re-Schedule'}
                        onPress={() => {
                          const params = {
                            company_id: meetingData?.COMPANY_ID,
                            user_id: meetingData?.USER_ID,
                            client_mobile: meetingData?.CLIENT_MOBILE,
                            client_name: meetingData?.CLIENT_NAME,
                            schedule_date: dayjs(meetingTime).format(
                              'YYYY-MM-DD HH:mm:ss',
                            ),
                            company_name: meetingData?.COMPANY_NAME,
                            service_name: meetingData?.SERVICE_NAME,
                            address: meetingData?.ADDRESS,
                            assigned_staff_id: meetingData?.ASSIGNED_STAFF_ID,
                            is_reshedule: '1',
                            reschedule_meeting_id:
                              meetingData?.RE_SCHEDULE == '1'
                                ? meetingData?.RE_SCHEDULE_MEETING_ID
                                : meetingData?.ID,
                            hide_meeting_id: meetingData?.ID,
                          };
                          rescheduleMeeting(params);
                        }}
                      />
                    </View>
                  ) : null}
                </View>
              ) : (
                <View style={{flex: 1}}>
                  <View style={{...appStyles.rowCenter, marginBottom: 16}}>
                    {meetingData?.PENDING_STAUS == 0 &&
                    meetingData?.status != 'ended' ? (
                      <CheckBox
                        title="Pending"
                        checked={checked == 1}
                        onPress={() =>
                          checked == 1 ? toggleCheckbox(0) : toggleCheckbox(1)
                        }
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
                    ) : null}
                    {meetingData?.status !== 'ended' ? (
                      <CheckBox
                        title="Completed"
                        checked={checked == 2}
                        onPress={() =>
                          checked == 2 ? toggleCheckbox(0) : toggleCheckbox(2)
                        }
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
                    ) : null}
                  </View>
                  {checked ? (
                    <Controller
                      control={control}
                      rules={{
                        required: false,
                      }}
                      render={({field: {onChange, onBlur, value}}) => (
                        <CustomInput
                          onBlur={onBlur}
                          onChangeText={onChange}
                          value={value}
                          placeholder="Remarks"
                          inputContainerStyle={styles.inputContainerStyle}
                          multiline={true}
                          numberOfLines={4}
                        />
                      )}
                      name="remarks"
                      defaultValue=""
                    />
                  ) : null}
                  {checked || meetingData?.status === 'ended' ? (
                    <CheckBox
                      title="Re-Schedule this meeeting"
                      checked={reSchedule}
                      onPress={toggleSchedule}
                      containerStyle={{
                        ...styles.checkContainerStyle,
                        marginBottom: 20,
                      }}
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
                  ) : null}

                  {reSchedule ? (
                    <View>
                      <TouchableOpacity
                        style={{marginTop: 16}}
                        onPress={() => {
                          setOpenDatePicker(true);
                        }}>
                        <Controller
                          control={control}
                          rules={{
                            required: false,
                          }}
                          render={({field: {onChange, onBlur, value}}) => (
                            <CustomInput
                              value={
                                meetingTime &&
                                dayjs(meetingTime).format(
                                  'DD MMM, YYYY hh:mm a',
                                )
                              }
                              editable={false}
                              onChangeText={onChange}
                              placeholder="Meeting Time"
                              inputContainerStyle={styles.inputContainerStyle}
                              containerStyle={{zIndex: 1}}
                              leftIcon={{
                                type: 'ant-design',
                                name: 'calendar',
                                size: 18,
                                color: GRAY_COLOR,
                              }}
                            />
                          )}
                          name="name"
                          defaultValue=""
                        />
                      </TouchableOpacity>
                      {meetingData?.status === 'ended' ? (
                        <CustomButton
                          // loading={isRescheduling}
                          title={'Re-Schedule'}
                          onPress={() => {
                            const params = {
                              company_id: meetingData?.COMPANY_ID,
                              user_id: meetingData?.USER_ID,
                              client_mobile: meetingData?.CLIENT_MOBILE,
                              client_name: meetingData?.CLIENT_NAME,
                              schedule_date: dayjs(meetingTime).format(
                                'YYYY-MM-DD HH:mm:ss',
                              ),
                              company_name: meetingData?.COMPANY_NAME,
                              service_name: meetingData?.SERVICE_NAME,
                              address: meetingData?.ADDRESS,
                              assigned_staff_id: meetingData?.ASSIGNED_STAFF_ID,
                              is_reshedule: '1',
                              reschedule_meeting_id:
                                meetingData?.RE_SCHEDULE == '1'
                                  ? meetingData?.RE_SCHEDULE_MEETING_ID
                                  : meetingData?.ID,
                              hide_meeting_id: meetingData?.ID,
                            };
                            rescheduleMeeting(params);
                          }}
                        />
                      ) : null}
                    </View>
                  ) : null}

                  {checked && checked == 1 ? (
                    <CustomSwipeButton
                      title={'Swipe to mark meeting pending'}
                      isLeft={true}
                      onSuccess={onPending}
                      shouldResetAfterSuccess={true}
                    />
                  ) : checked && checked == 2 ? (
                    <CustomSwipeButton
                      title={'Swipe to complete the meeting'}
                      isLeft={true}
                      onSuccess={() => {
                        isMeetingOTP ? mutate() : onComplete();
                      }}
                      shouldResetAfterSuccess={true}
                    />
                  ) : null}
                </View>
              )}
            </View>
          </View>
        </View>
        {size(meetingDetails) > 0 ? (
          <View>
            <Text fs={20} ff={PRIMARY_BOLD}>
              Follow Ups:
            </Text>
            {map(meetingDetails, d => (
              <View
                key={d.ID}
                style={{
                  ...appStyles.shadow,
                  backgroundColor: WHITE,
                  marginVertical: 8,
                  padding: 8,
                  borderRadius: 12,
                }}>
                <PersonalDetailItem
                  title={'Meeting Id'}
                  titleColor={BLACK}
                  value={`#${d?.ID}`}
                />
                {d?.SCHEDULE_DATE ? (
                  <PersonalDetailItem
                    title={'Meeting Scheduled Time'}
                    titleColor={BLACK}
                    value={dayjs(d?.SCHEDULE_DATE).format('DD MMM, YY hh:mm a')}
                  />
                ) : null}
                {d?.START_DATE ? (
                  <PersonalDetailItem
                    title={'Meeting Start Time'}
                    titleColor={BLACK}
                    value={dayjs(d?.START_DATE).format('DD MMM, YY hh:mm a')}
                  />
                ) : null}
                {d?.PENDING_DATE ? (
                  <PersonalDetailItem
                    title={'Meeting Pending Time'}
                    titleColor={BLACK}
                    value={dayjs(d?.PENDING_DATE).format('DD MMM, YY hh:mm a')}
                  />
                ) : null}
                {d?.END_DATE ? (
                  <PersonalDetailItem
                    title={'Meeting Ending Time'}
                    titleColor={BLACK}
                    value={dayjs(d?.END_DATE).format('DD MMM, YY hh:mm a')}
                  />
                ) : null}
                {d?.REMARKS ? (
                  <PersonalDetailItem
                    title={'Remarks'}
                    titleColor={BLACK}
                    value={d?.REMARKS}
                  />
                ) : null}
                <PersonalDetailItem
                  title={'Status'}
                  titleColor={BLACK}
                  value={d?.status}
                />
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>

      <DatePicker
        modal
        mode={'datetime'}
        isVisible={openDatePicker}
        date={meetingTime ?? new Date()}
        onConfirm={res => {
          setOpenDatePicker(false);
          setMeetingTime(res);
        }}
        onCancel={() => {
          setOpenDatePicker(false);
        }}
        minimumDate={dayjs().toDate()}
        title={'Select Meeting Time'}
      />

      <Dialog
        isVisible={isModalVisible}
        overlayStyle={styles.dialogOverlay}
        animationType="slide"
        onBackdropPress={toggleModal}>
        <TouchableOpacity style={styles.closeBtn} onPress={toggleModal}>
          <Icon
            name="closecircleo"
            type={ICON_ORIGIN.ANT_DESIGN}
            color={ERROR_COLOR}
            size={30}
          />
        </TouchableOpacity>
        <Text
          fs={20}
          ff={PRIMARY_SEMIBOLD}
          color={PRIMARY}
          ta={'center'}
          mb={15}>
          Verify Client's OTP
        </Text>
        <Text ta={'center'} mb={20} color={TEXT_COLOR_SECONDARY}>
          Enter OTP sent on client's mobile number
        </Text>
        <CustomInput
          placeholder="OTP"
          value={OTP}
          onChangeText={txt => setOTP(txt)}
          keyboardType="numeric"
          maxLength={6}
          inputContainerStyle={styles.inputContainerStyle}
          containerStyle={styles.containerStyle}
          inputStyle={styles.inputStyle}
          titleStyle={{fontFamily: PRIMARY_SEMIBOLD}}
        />

        <TouchableOpacity style={styles.resend} onPress={onResend}>
          <Text
            color={ERROR_COLOR}
            mr={WINDOW_WIDTH / 5}
            mt={-15}
            mb={10}
            ff={PRIMARY_MEDIUM}>
            Resend
          </Text>
        </TouchableOpacity>

        <CustomButton
          loading={isMarkingCompleted}
          title={'Verify'}
          onPress={onComplete}
          iconRight
          containerStyle={styles.verifyContainerStyle}
        />
      </Dialog>
    </BaseView>
  );
};
const styles = StyleSheet.create({
  contentContainerStyle: {
    flexGrow: 1,
    padding: 16,
  },
  checkContainerStyle: {
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 0,
  },
  inputContainerStyle: {
    borderWidth: 1,
  },
  dialogOverlay: {
    width: WINDOW_WIDTH - 32,
    justifyContent: 'center',
  },
  closeBtn: {alignSelf: 'flex-end', marginBottom: 12},
  containerStyle: {
    width: WINDOW_WIDTH / 2,
    alignSelf: 'center',
  },
  inputStyle: {
    textAlign: 'center',
    fontFamily: PRIMARY_SEMIBOLD,
  },
  resend: {alignSelf: 'flex-end'},
  verifyContainerStyle: {alignSelf: 'center'},
});
export default MeetingDetailScreen;
