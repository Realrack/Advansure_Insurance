import React, {useEffect, useState} from 'react';
import BaseView from '../../components/baseView';
import BackButton from '../../components/backButton';
import {ButtonGroup} from '@rneui/themed';
import {
  FONT_SIZE,
  GRAY_COLOR,
  PRIMARY_BOLD,
  THEME_COLOR,
  appStyles,
} from '../../theme';
import {ScrollView, StyleSheet, TouchableOpacity, View} from 'react-native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import dayjs from 'dayjs';
import CustomInput from '../../components/customInput';
import CustomButton from '../../components/customButton';
import {showErrorToast, showSuccessToast} from '../../utils/ToastManager';
import {LeaveValidation} from '../../Validation';
import {useUserStore} from '../../store/useUserStore';
import {STATUS} from '../../constants';
import Loader from '../../components/loader';
import {STORAGE_KEYS, getData} from '../../service/local_storage';
import UseStatusCheck from '../../constants/UseStatusCheck';
import {useNavigation} from '@react-navigation/native';

const ApplyForLeaveScreen = () => {
  const navigation = useNavigation();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const buttonGroupTitles = ['Single Day Leave', 'Multiple Day Leave'];
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [reason, setReason] = useState(null);
  const [openStartDatePicker, setOpenStartDatePicker] = useState(false);
  const [openEndDatePicker, setOpenEndDatePicker] = useState(false);
  const [loginData, setLoginData] = useState({});

  const updateIndex = index => {
    setSelectedIndex(index);
  };

  useEffect(() => {
    getData(STORAGE_KEYS.LOGIN_DATA)
      .then(retrievedData => {
        if (retrievedData) {
          setLoginData(retrievedData);
        } else {
        }
      })
      .catch(error => {});
  }, []);

  const applyForLeave = useUserStore(s => s.applyForLeave);
  const appliedLeaveStatus = useUserStore(s => s.appliedLeaveStatus);
  const loading = appliedLeaveStatus === STATUS.FETCHING;

  function customEncodeURIComponent(value) {
    const sanitizedValue = value.replace(/'/g, "\\'");
    return sanitizedValue;
  }

  // const onSubmit = () => {
  //   const data = {startDate, endDate, reason, selectedIndex};
  //   const errors = LeaveValidation(data);

  //   if (!errors) {
  //     applyForLeave({
  //       employee_id: loginData?.employer_id,
  //       type: selectedIndex === 0 ? 'SINGLE' : 'MULTIPLE',
  //       from_date: dayjs(startDate).format('YYYY-MM-DD'),
  //       to_date: selectedIndex === 1 ? dayjs(endDate).format('YYYY-MM-DD') : '',
  //       company: loginData?.company_id,
  //       comments: reason && customEncodeURIComponent(reason),
  //     }).then(response => {
  //       setStartDate(null);
  //       setEndDate(null);
  //       setReason(null);
  //       if (
  //         response?.data?.error ===
  //         'A leave request is already exist between these dates.'
  //       ) {
  //         showErrorToast('Leave Request Already Exists');
  //       } else if (response?.data?.message === 'Leave application saved.') {
  //         showSuccessToast('Leave Request sent');
  //       } else {
  //         showErrorToast(response?.data?.error);
  //       }
  //     });
  //   }
  // };

  const onSubmit = () => {
    const data = {startDate, endDate, reason, selectedIndex};
    const errors = LeaveValidation(data);

    if (!errors) {
      const startDateObj = dayjs(startDate);
      const endDateObj = dayjs(endDate);
      const differenceInDays = endDateObj.diff(startDateObj, 'days');

      if (selectedIndex === 1 && differenceInDays > 31) {
        showErrorToast('You cannot apply for leave for more than one month.');
      } else {
        applyForLeave({
          employee_id: loginData?.employer_id,
          type: selectedIndex === 0 ? 'SINGLE' : 'MULTIPLE',
          from_date: startDateObj.format('YYYY-MM-DD'),
          to_date: selectedIndex === 1 ? endDateObj.format('YYYY-MM-DD') : '',
          company: loginData?.company_id,
          comments: reason && customEncodeURIComponent(reason),
        }).then(response => {
          setStartDate(null);
          setEndDate(null);
          setReason(null);
          if (
            response?.data?.error ===
            'A leave request is already exist between these dates.'
          ) {
            showErrorToast('Leave Request Already Exists');
          } else if (response?.data?.message === 'Leave application saved.') {
            showSuccessToast('Leave Request sent');
          } else {
            showErrorToast(response?.data?.error);
          }
        });
      }
    }
  };

  UseStatusCheck({
    status: appliedLeaveStatus,
    onSuccess: () => {
      navigation.goBack();
    },
    onError: () => {},
  });

  return (
    <BaseView>
      <Loader loading={loading} />
      <BackButton title={'Apply for Leave'} />
      <ScrollView
        contentContainerStyle={appStyles.scrollStyle}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="always">
        <ButtonGroup
          containerStyle={styles.btnGrpContStyle}
          textStyle={styles.buttonGroupTextStyle}
          onPress={updateIndex}
          selectedIndex={selectedIndex}
          buttons={buttonGroupTitles}
          selectedButtonStyle={{backgroundColor: THEME_COLOR}}
        />

        <View style={appStyles.rowSpread}>
          <TouchableOpacity
            style={styles.datePicker}
            onPress={() => setOpenStartDatePicker(true)}>
            <CustomInput
              editable={false}
              inputContainerStyle={{borderWidth: 1}}
              placeholder={selectedIndex === 0 ? 'Date of Leave' : 'Start Date'}
              value={startDate && dayjs(startDate).format('DD/MM/YYYY')}
              leftIcon={{
                type: 'ant-design',
                name: 'calendar',
                size: 18,
                color: GRAY_COLOR,
              }}
            />
          </TouchableOpacity>

          {selectedIndex === 1 && (
            <TouchableOpacity
              style={styles.datePicker}
              onPress={() => setOpenEndDatePicker(true)}>
              <CustomInput
                editable={false}
                inputContainerStyle={{borderWidth: 1}}
                placeholder="End Date"
                value={endDate && dayjs(endDate).format('DD/MM/YYYY')}
                leftIcon={{
                  type: 'ant-design',
                  name: 'calendar',
                  size: 18,
                  color: GRAY_COLOR,
                }}
              />
            </TouchableOpacity>
          )}
          <DateTimePickerModal
            isVisible={openStartDatePicker}
            mode="date"
            onConfirm={res => {
              setOpenStartDatePicker(false);
              setStartDate(res);
            }}
            onCancel={() => {
              setOpenStartDatePicker(false);
            }}
            is24Hour={true}
            minimumDate={dayjs().toDate()}
            timePickerModeAndroid="clock"
          />
          <DateTimePickerModal
            isVisible={openEndDatePicker}
            mode="date"
            onConfirm={res => {
              setOpenEndDatePicker(false);
              setEndDate(res);
            }}
            onCancel={() => {
              setOpenEndDatePicker(false);
            }}
            is24Hour={true}
            minimumDate={dayjs().toDate()}
            timePickerModeAndroid="clock"
          />
        </View>

        <CustomInput
          placeholder={'Leave Reason...'}
          label={'Leave Reason...'}
          value={reason}
          onChangeText={txt => setReason(txt)}
          multiline
          numberOfLines={4}
          inputContainerStyle={styles.inputContainerStyle}
        />
        <CustomButton title={'Apply Now'} onPress={onSubmit} />
      </ScrollView>
    </BaseView>
  );
};

const styles = StyleSheet.create({
  btnGrpContStyle: {
    borderRadius: 10,
    marginHorizontal: 0,
    marginBottom: 20,
  },
  buttonGroupTextStyle: {
    fontFamily: PRIMARY_BOLD,
    fontSize: FONT_SIZE.f13,
  },
  labelText: {
    color: THEME_COLOR,
    marginLeft: 13,
    marginVertical: 4,
    fontSize: 14,
  },
  datePicker: {
    flex: 1,
  },
  inputContainerStyle: {
    borderWidth: 1,
  },
});

export default ApplyForLeaveScreen;
