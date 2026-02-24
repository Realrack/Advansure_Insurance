/* eslint-disable react-hooks/exhaustive-deps */
import {
  Linking,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import BaseView from '../../components/baseView';
import BackButton from '../../components/backButton';
import Text from '../../components/customText';
import {
  BLACK,
  ERROR_COLOR,
  GRAY_COLOR,
  PRIMARY_SEMIBOLD,
  SUCCESS_COLOR,
  TEXT_COLOR_PRIMARY,
  THEME_COLOR,
  WARNING_COLOR,
  WHITE,
  appStyles,
} from '../../theme';
import {Icon} from '@rneui/themed';
import {TEMPUSERIMAGE} from '../../images';
import {Dropdown} from 'react-native-element-dropdown';
import {useNavigation, useRoute} from '@react-navigation/native';
import {useAdminStore} from '../../store/useAdminStore';
import {ICON_ORIGIN, STATUS} from '../../constants';
import Loader from '../../components/loader';
import dayjs from 'dayjs';
import {ROUTES} from '../../navigation/routes';
import {RenderEmptyData} from '../../components/renderEmptyData';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import FastImage from 'react-native-fast-image';

const EmployeeCard = ({employeeData}) => {
  const navigation = useNavigation();
  const validIn = employeeData?.employer_valid_in;
  const validOut = employeeData?.employer_valid_out;

  const todayIN = dayjs(employeeData?.todayIN[0]?.attendance_time).format(
    'HH:mm',
  );
  const todayOUT = dayjs(employeeData?.todayOUT[0]?.attendance_time).format(
    'HH:mm',
  );

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() =>
        navigation.navigate(ROUTES.ATTENDANCE_SCREEN, {
          employee_id: employeeData?.employer_id,
          title: 'Check employees attendance here',
          user: 'admin',
        })
      }
      style={checkStyles.card}>
      <FastImage
        source={
          employeeData?.employer_profile
            ? {
                uri: `https://www.new.advansureinsurance.com/uploads/staff/${employeeData?.employer_profile}`,
              }
            : TEMPUSERIMAGE
        }
        style={checkStyles.imgSpecs}
        resizeMode={FastImage.resizeMode.contain}
      />
      <View style={checkStyles.detailCont}>
        <Text>{employeeData?.employer_name}</Text>
        <Text fs={12}>({employeeData?.employer_position_id})</Text>
        <Text>{employeeData?.employer_phone}</Text>
        {employeeData?.todayIN[0] && (
          <>
            <Text>
              In at:{' '}
              {dayjs(employeeData?.todayIN[0]?.attendance_time).format('HH:mm')}
            </Text>
            <Text
              fs={12}
              ml={10}
              color={
                todayIN === validIn
                  ? SUCCESS_COLOR
                  : todayIN > validIn
                  ? ERROR_COLOR
                  : SUCCESS_COLOR
              }>
              (
              {todayIN === validIn
                ? 'at time'
                : todayIN > validIn
                ? 'late'
                : 'early'}
              )
            </Text>
          </>
        )}
        {employeeData?.todayOUT[0] && (
          <>
            <Text>
              Out at:{' '}
              {dayjs(employeeData?.todayOUT[0]?.attendance_time).format(
                'HH:mm',
              )}
            </Text>
            <Text
              fs={12}
              ml={10}
              color={
                todayOUT === validOut
                  ? SUCCESS_COLOR
                  : todayOUT > validOut
                  ? SUCCESS_COLOR
                  : ERROR_COLOR
              }>
              (
              {todayOUT === validOut
                ? 'at time'
                : todayOUT > validOut
                ? 'late'
                : 'early'}
              )
            </Text>
          </>
        )}
      </View>
      <View style={{flex: 1, justifyContent: 'flex-end'}}>
        <TouchableOpacity
          onPress={() =>
            Linking.openURL(`tel: 91${employeeData?.employer_phone}`)
          }
          style={[
            appStyles.row,
            appStyles.shadow,
            {
              justifyContent: 'center',
              alignItems: 'center',
              backgroundColor: SUCCESS_COLOR,
              alignSelf: 'flex-end',
              width: 40,
              height: 40,
              borderRadius: 100,
            },
          ]}>
          <Icon name="phone" color={WHITE} />
        </TouchableOpacity>
        <View style={[appStyles.row, {justifyContent: 'flex-end', flex: 1}]}>
          <Icon
            name="circle"
            color={
              employeeData?.attendance_status === 'ABSENT'
                ? ERROR_COLOR
                : employeeData?.attendance_status === 'LEAVE'
                ? WARNING_COLOR
                : employeeData?.todayOUT[0]?.attendance_type === 'early' ||
                  employeeData?.todayOUT[0]?.attendance_type === 'cron'
                ? WARNING_COLOR
                : SUCCESS_COLOR
            }
          />
          <Text ml={8}>
            {employeeData?.attendance_status === 'ABSENT'
              ? 'Absent'
              : employeeData?.attendance_status === 'LEAVE'
              ? 'On Leave'
              : employeeData?.todayOUT[0]?.attendance_type === 'early' ||
                employeeData?.todayOUT[0]?.attendance_type === 'cron'
              ? 'Halfday'
              : 'Present'}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};
const dropData = [
  {label: 'All', value: 'All'},
  {label: 'Present', value: 'Present'},
  {label: 'In', value: 'In'},
  {label: 'Out', value: 'Out'},
  {label: 'Absent', value: 'Absent'},
  {label: 'On Leave', value: 'On Leave'},
];

const CheckAttendenceScreen = () => {
  const [value, setValue] = useState(null);
  const route = useRoute();
  const {loginData} = route.params;
  const [openDatePicker, setOpenDatePicker] = useState(false);
  const [date, setDate] = useState(null);
  const getEmployeeAttendance = useAdminStore(s => s.getEmployeeAttendance);
  const employeeAttendanceDetails = useAdminStore(
    s => s.employeeAttendanceDetails,
  );
  const employeeAttendanceStatus = useAdminStore(
    s => s.employeeAttendanceStatus,
  );
  const [myStatus, setMyStatus] = useState(false);
  const [filteredData, setFilteredData] = useState(null);

  const loading = myStatus || employeeAttendanceStatus === STATUS.FETCHING;

  useEffect(() => {
    const payload = {
      filter_date: date ? dayjs(date).format('YYYY-MM-DD') : null,
    };
    getEmployeeAttendance(
      `myemployees/${loginData?.employer_id}`,
      // `myemployees/10`,

      payload,
    ).then(response => {
      setFilteredData(response?.data?.data);
    });
  }, [date]);
  useEffect(() => {
    setMyStatus(true);
    if (value === 'Present') {
      setFilteredData(
        employeeAttendanceDetails?.filter(
          d =>
            d.attendance_status !== 'ABSENT' && d.attendance_status !== 'LEAVE',
        ),
        setMyStatus(false),
      );
    } else if (value === 'On Leave') {
      setFilteredData(
        employeeAttendanceDetails?.filter(d => d.attendance_status === 'LEAVE'),
        setMyStatus(false),
      );
    } else if (value === 'In') {
      setFilteredData(
        employeeAttendanceDetails?.filter(
          d => d.attendance_status === 'PRESENT',
        ),
        setMyStatus(false),
      );
    } else if (value === 'Out') {
      setFilteredData(
        employeeAttendanceDetails?.filter(d => d.attendance_status === 'OUT'),
        setMyStatus(false),
      );
    } else if (value === 'Absent') {
      setFilteredData(
        employeeAttendanceDetails?.filter(
          d => d.attendance_status === 'ABSENT',
        ),
        setMyStatus(false),
      );
    } else if (value === null || value === 'All') {
      setFilteredData(employeeAttendanceDetails && employeeAttendanceDetails);
      setMyStatus(false);
    } else {
      setFilteredData(employeeAttendanceDetails && employeeAttendanceDetails);
      setMyStatus(false);
    }
  }, [value]);

  const AbsentList = employeeAttendanceDetails?.filter(
    d => d.attendance_status === 'ABSENT',
  );
  const PresentList = employeeAttendanceDetails?.filter(
    d => d.attendance_status !== 'ABSENT' && d.attendance_status !== 'LEAVE',
  );
  const LeaveList = employeeAttendanceDetails?.filter(
    d => d.attendance_status === 'LEAVE',
  );

  const renderItem = item => {
    return (
      <View style={checkStyles.item}>
        <Text style={checkStyles.textItem}>{item.label}</Text>
      </View>
    );
  };
  return (
    <BaseView>
      <Loader loading={loading} />
      <BackButton title={'Check Attendance'} />
      <ScrollView>
        <View style={checkStyles.mainView}>
          <View style={checkStyles.imageAndBtnContainer}>
            <View>
              <Text style={checkStyles.leaveSection}>Attendance Section</Text>
              <Text fs={12} color={WHITE}>
                Check employees status here
              </Text>
            </View>
          </View>

          <View style={{...appStyles.row, alignSelf: 'flex-end'}}>
            <Dropdown
              style={checkStyles.dropdown}
              placeholderStyle={checkStyles.placeholderStyle}
              selectedTextStyle={checkStyles.selectedTextStyle}
              data={dropData}
              maxHeight={250}
              labelField="label"
              valueField="value"
              placeholder="Filter"
              value={value}
              onChange={item => {
                setValue(item.value);
              }}
              renderItem={renderItem}
              renderRightIcon={() => (
                <Icon
                  size={22}
                  name="options-outline"
                  color={TEXT_COLOR_PRIMARY}
                  type="ionicon"
                />
              )}
            />
            <TouchableOpacity
              onPress={() => setOpenDatePicker(true)}
              style={{
                backgroundColor: GRAY_COLOR,
                borderRadius: 6,
                height: 30,
                justifyContent: 'center',
                alignItems: 'center',
                marginRight: 12,
                paddingHorizontal: 4,
              }}>
              <Icon name="calendar" size={22} type={ICON_ORIGIN.ANT_DESIGN} />
            </TouchableOpacity>
          </View>
          <Text style={appStyles.subTitle} ta={'center'}>
            {date ? dayjs(date).format('DD MMM YYYY') : 'Today'} Report
          </Text>
          <View style={checkStyles.attendCard}>
            <Text>Total Employees: {employeeAttendanceDetails?.length}</Text>
            <Text color={SUCCESS_COLOR} ff={PRIMARY_SEMIBOLD}>
              Present Today: {PresentList?.length}
            </Text>
            <Text color={ERROR_COLOR} ff={PRIMARY_SEMIBOLD}>
              Absent Today: {AbsentList?.length}
            </Text>
            <Text color={WARNING_COLOR} ff={PRIMARY_SEMIBOLD}>
              On Leave Today: {LeaveList?.length}
            </Text>
          </View>
          <RenderEmptyData
            myData={filteredData}
            text={'No data found'}
            textColor={THEME_COLOR}
          />
          {filteredData?.map(item => (
            <EmployeeCard key={item?.employer_id} employeeData={item} />
          ))}
        </View>
      </ScrollView>
      <DateTimePickerModal
        isVisible={openDatePicker}
        mode="date"
        onConfirm={res => {
          setOpenDatePicker(false);
          setDate(res);
          setValue('All');
        }}
        onCancel={() => {
          setOpenDatePicker(false);
        }}
        date={date ? date : new Date()}
        is24Hour={true}
        timePickerModeAndroid="clock"
        maximumDate={new Date()}
      />
    </BaseView>
  );
};
export const checkStyles = StyleSheet.create({
  mainView: {
    ...appStyles.shadow,
    backgroundColor: WHITE,
    borderRadius: 10,
    margin: 12,
  },
  imageAndBtnContainer: {
    ...appStyles.rowSpread,
    paddingHorizontal: 12,
    backgroundColor: THEME_COLOR,
    paddingVertical: 8,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  leaveSection: {
    fontSize: 14,
    fontFamily: PRIMARY_SEMIBOLD,
    color: WHITE,
  },
  imgSpecs: {
    width: 70,
    height: 70,
    borderRadius: 35,
  },
  card: {
    ...appStyles.rowSpread,
    ...appStyles.shadow,
    backgroundColor: WHITE,
    margin: 12,
    padding: 8,
    borderRadius: 10,
  },
  item: {
    paddingLeft: 10,
    backgroundColor: WHITE,
  },
  textItem: {
    fontSize: 15,
    color: BLACK,
    paddingVertical: 8,
  },
  dropdown: {
    backgroundColor: GRAY_COLOR,
    borderRadius: 10,
    paddingRight: 8,
    width: 110,
    alignSelf: 'flex-end',
    height: 30,
    marginVertical: 10,
    marginRight: 12,
  },
  placeholderStyle: {
    fontSize: 15,
    color: TEXT_COLOR_PRIMARY,
    marginLeft: 10,
  },
  selectedTextStyle: {
    fontSize: 14,
    color: BLACK,
    marginLeft: 10,
  },
  detailCont: {
    marginLeft: 16,
  },
  attendCard: {
    ...appStyles.shadow,
    backgroundColor: WHITE,
    margin: 12,
    padding: 12,
    borderRadius: 10,
  },
});

export default CheckAttendenceScreen;
