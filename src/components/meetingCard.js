import React, {useEffect, useState} from 'react';
import {Alert, StyleSheet, TouchableOpacity, View} from 'react-native';
import Text from './customText';
import {
  BLACK,
  GRAY_COLOR,
  PRIMARY_BOLD,
  PRIMARY_SEMIBOLD,
  SECONDARY,
  THEME_COLOR,
  WARNING_COLOR,
  WHITE,
  appStyles,
} from '../theme';
import dayjs from 'dayjs';
import {PersonalDetailItem} from './personalDetailItem';
import StepIndicator from 'react-native-step-indicator';
import {useNavigation} from '@react-navigation/native';
import {ROUTES} from '../navigation/routes';
import {Icon} from '@rneui/themed';
import {ICON_ORIGIN} from '../constants';
import _ from 'lodash';
import {StaffSelectDialog} from './staffSelectDialog';
import {useMutation} from '@tanstack/react-query';
import {apis} from '../service/api';
import {showErrorToast, showSuccessToast} from '../utils/ToastManager';
import {filter} from 'lodash';
import {useAppStore} from '../store/useAppStore';

const MeetingCard = ({
  meetingData,
  loginData,
  isMeetingManager,
  staffListData,
  isDropped,
  onDrop,
}) => {
  const isAdmin = useAppStore(s => s.isAdmin);
  const navigation = useNavigation();
  const labels = [
    ' Started',
    'Pending',
    meetingData?.HIDE_RESCHEDULE == '1' ? 'Rescheduled' : 'Ended',
  ];

  const [selectedStaff, setSelectedStaff] = useState(null);
  const [staffDialog, setStaffDialog] = useState(false);
  const toggleStaffDialog = () => setStaffDialog(!staffDialog);
  const {mutate: changeStatus, isPending: isChanging} = useMutation({
    mutationFn: async payload => {
      const res = await apis.changeAssignedStaff(payload);
      return res.data;
    },
    onSuccess: data => {
      if (data?.success) {
        showSuccessToast(data?.message);
      } else {
        showErrorToast(data?.message);
      }
    },
  });

  const {mutate: dropMeeting, isPending: isDropping} = useMutation({
    mutationFn: async payload => {
      const res = await apis.dropMeeting(payload);
      return res.data;
    },
    onSuccess: data => {
      if (data?.success) {
        showSuccessToast(data?.message);
        onDrop();
      } else {
        showErrorToast(data?.message);
      }
    },
  });
  const customStyles = {
    stepIndicatorSize: 25,
    currentStepIndicatorSize: 30,
    separatorStrokeWidth: 2,
    currentStepStrokeWidth: 3,
    stepStrokeWidth: 3,
    stepStrokeCurrentColor: SECONDARY,
    stepStrokeFinishedColor: SECONDARY,
    stepStrokeUnFinishedColor: '#aaaaaa',
    separatorFinishedColor: SECONDARY,
    separatorUnFinishedColor: '#aaaaaa',
    stepIndicatorFinishedColor: SECONDARY,
    stepIndicatorUnFinishedColor: '#ffffff',
    stepIndicatorCurrentColor: SECONDARY,
    stepIndicatorLabelFontSize: 0,
    currentStepIndicatorLabelFontSize: 0,
    stepIndicatorLabelCurrentColor: 'transparent',
    stepIndicatorLabelFinishedColor: 'transparent',
    stepIndicatorLabelUnFinishedColor: 'transparent',
    labelColor: '#999999',
    labelSize: 13,
    labelFontFamily: PRIMARY_SEMIBOLD,
    currentStepLabelColor: SECONDARY,
  };

  const showDeleteAlert = () => {
    Alert.alert(
      'Delete Confirmation',
      'Are you sure you want to drop this meeeting?',
      [
        {
          text: 'Cancel',
          onPress: () => {},
          style: 'cancel',
        },
        {
          text: 'Drop',
          onPress: () => dropMeeting({meeting_id: meetingData?.ID}),
        },
      ],
      {cancelable: true},
    );
  };

  const currentPosition =
    meetingData?.status === 'schedule'
      ? null
      : meetingData?.HIDE_RESCHEDULE == '1'
      ? 2
      : meetingData?.status === 'started'
      ? 0
      : meetingData?.status === 'pending'
      ? 1
      : meetingData?.status === 'ended'
      ? 2
      : null;

  useEffect(() => {
    if (meetingData?.ASSIGNED_STAFF_ID) {
      const tempArr = filter(
        staffListData?.staffs,
        i => i.ID === meetingData?.ASSIGNED_STAFF_ID,
      );
      setSelectedStaff(tempArr[0]);
    }
  }, [meetingData]);
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() =>
        navigation.navigate(ROUTES.MEETING_DETAIL_SCREEN, {
          meetingData,
          loginData,
        })
      }>
      <View style={appStyles.rowSpread}>
        <TouchableOpacity
          disabled={meetingData?.CRM_STATUS != 0}
          onPress={() =>
            navigation.navigate(ROUTES.ADD_LEAD_FROM_MEETING, {meetingData})
          }
          style={{
            alignSelf: 'flex-end',
            backgroundColor: meetingData?.CRM_STATUS == 0 ? SECONDARY : WHITE,
            paddingHorizontal: 4,
            paddingVertical: 4,
            borderRadius: 8,
            marginTop: 4,
            borderWidth: 1,
            borderColor: meetingData?.CRM_STATUS == 0 ? WHITE : THEME_COLOR,
          }}>
          <Text color={THEME_COLOR} fs={12} ff={PRIMARY_SEMIBOLD}>
            {meetingData?.CRM_STATUS == 0 ? 'Add To Lead' : 'Added To Lead'}
          </Text>
        </TouchableOpacity>
        {!isDropped ? (
          <TouchableOpacity
            onPress={showDeleteAlert}
            style={{
              alignSelf: 'flex-end',
              backgroundColor: SECONDARY,
              paddingHorizontal: 4,
              paddingVertical: 4,
              borderRadius: 8,
              marginTop: 4,
            }}>
            <Text color={THEME_COLOR} fs={12} ff={PRIMARY_SEMIBOLD}>
              Drop
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>
      {meetingData?.ASSIGNED_STAFF_ID == loginData?.employer_id ? (
        <Text
          style={{
            backgroundColor: WARNING_COLOR,
            padding: 4,
            borderRadius: 8,
            alignSelf: 'flex-start',
          }}
          fs={12}
          ff={PRIMARY_BOLD}>
          Ass. by: {meetingData?.employer_name}
        </Text>
      ) : isMeetingManager || isAdmin ? (
        <Text
          style={{
            backgroundColor: WARNING_COLOR,
            padding: 4,
            borderRadius: 8,
            alignSelf: 'flex-start',
          }}
          fs={12}
          ff={PRIMARY_BOLD}>
          Staff: {meetingData?.employer_name}
        </Text>
      ) : (
        <Text />
      )}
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
      <PersonalDetailItem
        title={'Meeting Id'}
        titleColor={BLACK}
        value={`#${meetingData?.ID}`}
      />

      <PersonalDetailItem
        title={'Client Name'}
        titleColor={BLACK}
        value={meetingData?.CLIENT_NAME?.trim()}
      />
      <PersonalDetailItem
        title={'Client Mob. No.'}
        titleColor={BLACK}
        value={meetingData?.CLIENT_MOBILE}
      />

      <PersonalDetailItem
        title={'Company Name'}
        titleColor={BLACK}
        value={meetingData?.COMPANY_NAME}
      />

      <PersonalDetailItem
        title={'Location'}
        titleColor={BLACK}
        value={meetingData?.ADDRESS}
      />

      <PersonalDetailItem
        title={'Service'}
        titleColor={BLACK}
        value={meetingData?.SERVICE_NAME}
      />

      {meetingData?.SCHEDULE_DATE ? (
        <PersonalDetailItem
          title={'Meeting Scheduled Time'}
          titleColor={BLACK}
          value={dayjs(meetingData?.SCHEDULE_DATE).format('DD MMM, YY hh:mm a')}
        />
      ) : null}
      {meetingData?.START_DATE ? (
        <PersonalDetailItem
          title={'Meeting Start Time'}
          titleColor={BLACK}
          value={dayjs(meetingData?.START_DATE).format('DD MMM, YY hh:mm a')}
        />
      ) : null}
      {meetingData?.PENDING_DATE ? (
        <PersonalDetailItem
          title={'Meeting Pending Time'}
          titleColor={BLACK}
          value={dayjs(meetingData?.PENDING_DATE).format('DD MMM, YY hh:mm a')}
        />
      ) : null}

      {meetingData?.END_DATE ? (
        <PersonalDetailItem
          title={'Meeting Ending Time'}
          titleColor={BLACK}
          value={dayjs(meetingData?.END_DATE).format('DD MMM, YY hh:mm a')}
        />
      ) : null}

      <PersonalDetailItem
        title={'Remarks'}
        titleColor={BLACK}
        value={meetingData?.REMARKS}
      />

      {meetingData?.RE_SCHEDULE == '1' ? (
        <Text
          style={{
            backgroundColor: WARNING_COLOR,
            alignSelf: 'flex-start',
            padding: 4,
            borderRadius: 8,
          }}
          fs={16}
          ff={PRIMARY_SEMIBOLD}>
          This meeting is rescheduled!
        </Text>
      ) : null}
      <PersonalDetailItem
        title={'Last Remarks'}
        titleColor={BLACK}
        value={meetingData?.LAST_REMARKS}
      />

      {meetingData?.USER_ID == loginData?.employer_id || isMeetingManager ? (
        <TouchableOpacity
          onPress={toggleStaffDialog}
          activeOpacity={0.89}
          style={{
            backgroundColor: GRAY_COLOR,
            borderRadius: 10,
            height: 40,
            justifyContent: 'center',
            marginRight: 12,
            marginHorizontal: 8,
            flex: 1,
            alignSelf: 'flex-end',
            width: 250,
            marginVertical: 8,
          }}>
          <View style={appStyles.row}>
            <Text
              numberOfLines={2}
              flex={1}
              fs={14}
              ml={12}
              ff={PRIMARY_SEMIBOLD}>
              {selectedStaff ? selectedStaff?.NAME : 'Select Staff'}
            </Text>
            <Icon
              name="chevron-down"
              type="entypo"
              containerStyle={{marginRight: 8}}
            />
          </View>
        </TouchableOpacity>
      ) : null}
      <Text />
      <StepIndicator
        customStyles={customStyles}
        currentPosition={currentPosition}
        labels={labels}
        stepCount={3}
      />
      <StaffSelectDialog
        visible={staffDialog}
        toggle={toggleStaffDialog}
        data={staffListData?.staffs}
        setValue={() => {}}
        setSelectedValue={setSelectedStaff}
        isChange
        onChange={id => {
          changeStatus({
            meeting_id: meetingData?.ID,
            assign_staff_id: id,
          });
        }}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    ...appStyles.shadow,
    backgroundColor: WHITE,
    margin: 12,
    padding: 8,
    borderRadius: 12,
  },
});

export default MeetingCard;
