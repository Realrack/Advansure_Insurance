import React, {useEffect, useState} from 'react';
import BaseView from '../../components/baseView';
import Text from '../../components/customText';
import {
  Linking,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ERROR_COLOR,
  GRAY_COLOR,
  PRIMARY_BOLD,
  PRIMARY_SEMIBOLD,
  SUCCESS_COLOR,
  THEME_COLOR,
  WHITE,
  WINDOW_WIDTH,
  appStyles,
} from '../../theme';
import BackButton from '../../components/backButton';
import {Icon} from '@rneui/themed';
import {TEMPUSERIMAGE} from '../../images';
import {useRoute} from '@react-navigation/native';
import {useAdminStore} from '../../store/useAdminStore';
import {STATUS} from '../../constants';
import Loader from '../../components/loader';
import dayjs from 'dayjs';
import {showErrorToast, showSuccessToast} from '../../utils/ToastManager';
import {RenderEmptyData} from '../../components/renderEmptyData';
import FastImage from 'react-native-fast-image';

const LeaveItem = ({leaveData, rejFun, appFun, comType}) => {
  return (
    <View style={styles.card}>
      <View>
        <FastImage
          source={
            leaveData?.employer_image
              ? {uri: `https://thehrmsoftware.in${leaveData?.employer_image}`}
              : TEMPUSERIMAGE
          }
          style={styles.imgSpecs}
          resizeMode={FastImage.resizeMode.contain}
        />
        <TouchableOpacity
          onPress={() => Linking.openURL(`tel:91${leaveData?.employer_phone}`)}
          style={styles.mobileContainer}>
          <Icon name="phone" color="#fff" />
        </TouchableOpacity>
      </View>
      <View style={styles.detailsContainer}>
        <Text style={appStyles.subTitle}>{leaveData?.employer_name}</Text>
        <Text>Employee Id: {leaveData?.employee_id}</Text>
        <Text>Leave Type: {leaveData?.leave_type}</Text>
        <Text>
          {leaveData?.leave_type === 'SINGLE'
            ? 'Date of Leave:'
            : 'Start Date:'}{' '}
          {dayjs(leaveData?.leave_start).format('DD/MM/YYYY')}
        </Text>
        {leaveData?.leave_type === 'MULTIPLE' && (
          <Text>
            End Date: {dayjs(leaveData?.leave_end).format('DD/MM/YYYY')}
          </Text>
        )}
        <Text width={WINDOW_WIDTH / 1.8}>
          Reason: {leaveData?.leave_comments}
        </Text>

        <TouchableOpacity style={styles.mailStyle}>
          <Text
            width={WINDOW_WIDTH / 1.7}
            ta={'center'}
            style={styles.mailText}
            onPress={() =>
              Linking.openURL(`mailto:${leaveData?.employer_email}`)
            }>
            {leaveData?.employer_email}
          </Text>
        </TouchableOpacity>
        {comType === 'New Requests' && (
          <View style={styles.btnContainer}>
            <TouchableOpacity
              style={styles.btn}
              onPress={() => appFun(leaveData?.leave_id)}>
              <Text style={styles.resText}>Accept</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => rejFun(leaveData?.leave_id)}
              style={[styles.btn, {backgroundColor: ERROR_COLOR}]}>
              <Text style={styles.resText}>Reject</Text>
            </TouchableOpacity>
          </View>
        )}
        {comType === 'Previous Requests' && (
          <TouchableOpacity
            disabled
            style={[
              styles.btn,
              {
                marginTop: 10,
                backgroundColor:
                  leaveData?.leave_status_text === 'approved'
                    ? SUCCESS_COLOR
                    : leaveData?.leave_status_text === 'rejected'
                    ? ERROR_COLOR
                    : null,
              },
            ]}>
            <Text style={styles.resText}>
              {leaveData?.leave_status_text === 'approved'
                ? 'Accepted'
                : leaveData?.leave_status_text === 'rejected'
                ? 'Rejected'
                : null}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const ShowLeaveRequestScreen = () => {
  const [refresh, setRefresh] = useState(false);
  const route = useRoute();
  const {loginData} = route.params;
  const {comType} = route.params;
  const employeeLeaves = useAdminStore(s => s.employeeLeaves);
  const employeeLeavesStatus = useAdminStore(s => s.employeeLeavesStatus);
  const getAllLeaves = useAdminStore(s => s.getAllLeaves);
  const allLeavesStatus = useAdminStore(s => s.allLeavesStatus);
  const loading =
    employeeLeavesStatus === STATUS.FETCHING ||
    allLeavesStatus === STATUS.FETCHING;

  const [attData, setAttData] = useState(null);

  useEffect(() => {
    if (comType === 'New Requests') {
      employeeLeaves({my_id: loginData?.employer_id}).then(res => {
        setAttData(res?.data?.data);
      });
    } else if (comType === 'Previous Requests') {
      getAllLeaves({my_id: loginData?.employer_id}).then(res => {
        setAttData(res?.data?.data);
      });
    }
  }, [refresh]);

  const acceptLeave = useAdminStore(s => s.acceptLeave);
  const rejectLeave = useAdminStore(s => s.rejectLeave);

  const rejectedFun = leaveId => {
    rejectLeave({
      my_id: loginData?.employer_id,
      leave_id: leaveId,
    });
    setRefresh(!refresh);
    showErrorToast('Request rejected!');
  };
  const acceptedFun = leaveId => {
    acceptLeave({
      my_id: loginData?.employer_id,
      leave_id: leaveId,
    });
    setRefresh(!refresh);
    showSuccessToast('Request accepted!');
  };
  return (
    <BaseView>
      <Loader loading={loading} />
      <BackButton title={comType} />
      <ScrollView
        contentContainerStyle={appStyles.scrollStyle}
        showsVerticalScrollIndicator={false}>
        <RenderEmptyData
          text={'No Data Found'}
          textColor={THEME_COLOR}
          myData={attData}
          style={{marginTop: -60}}
        />
        {attData?.map(item => (
          <LeaveItem
            key={item?.leave_id}
            leaveData={item}
            rejFun={rejectedFun}
            appFun={acceptedFun}
            comType={comType}
          />
        ))}
      </ScrollView>
    </BaseView>
  );
};

const styles = StyleSheet.create({
  card: {
    ...appStyles.shadow,
    ...appStyles.row,
    backgroundColor: WHITE,
    padding: 8,
    borderRadius: 10,
    marginBottom: 20,
  },
  imgSpecs: {
    width: 70,
    height: 70,
    borderRadius: 35,
  },
  mobileContainer: {
    backgroundColor: THEME_COLOR,
    padding: 8,
    borderRadius: 60,
    elevation: 5,
    alignSelf: 'center',
    marginVertical: 5,
  },
  detailsContainer: {
    marginLeft: 20,
    alignSelf: 'flex-start',
  },
  btnContainer: {
    ...appStyles.rowSpread,
    marginVertical: 10,
  },
  btn: {
    ...appStyles.center,
    backgroundColor: SUCCESS_COLOR,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 30,
  },
  resText: {
    color: WHITE,
    fontFamily: PRIMARY_BOLD,
  },
  mailStyle: {
    backgroundColor: GRAY_COLOR,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 4,
    marginVertical: 4,
  },
  mailText: {
    color: THEME_COLOR,
    fontFamily: PRIMARY_SEMIBOLD,
  },
});

export default ShowLeaveRequestScreen;
