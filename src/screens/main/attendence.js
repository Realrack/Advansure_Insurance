import {ScrollView, StyleSheet, TouchableOpacity, View} from 'react-native';
import React, {useEffect, useState} from 'react';
import {ButtonGroup, Icon} from '@rneui/themed';
import {
  ERROR_COLOR,
  FONT_SIZE,
  PRIMARY_BOLD,
  PRIMARY_MEDIUM,
  PRIMARY_SEMIBOLD,
  SUCCESS_COLOR,
  THEME_COLOR,
  WARNING_COLOR,
  WHITE,
  WINDOW_WIDTH,
  appStyles,
} from '../../theme';
import {ATTENDENCEIMAGE} from '../../images';
import Text from '../../components/customText';
import BaseView from '../../components/baseView';
import CustomCalendar from '../../components/customCalender';
import BackButton from '../../components/backButton';
import dayjs from 'dayjs';
import {useAdminStore} from '../../store/useAdminStore';
import {useNavigation, useRoute} from '@react-navigation/native';
import {STATUS} from '../../constants';
import Loader from '../../components/loader';
import {ROUTES} from '../../navigation/routes';
import FastImage from 'react-native-fast-image';

export const MyCard = ({date, attendanceData, nameData}) => {
  return (
    <View style={attendanceStyles.card}>
      <View style={appStyles.row}>
        <FastImage
          source={ATTENDENCEIMAGE}
          style={attendanceStyles.imgSpecs}
          resizeMode={FastImage.resizeMode.contain}
        />
        <View style={attendanceStyles.detailContainer}>
          <Text style={attendanceStyles.leaveRequest}>Attendance Card</Text>
          <Text style={attendanceStyles.detailText}>
            Name: {nameData?.employer_name}
          </Text>
        </View>
      </View>
      <View style={attendanceStyles.borderLine} />
      <View style={appStyles.rowSpread}>
        <Text style={[attendanceStyles.leaveRequest, {fontSize: 13}]}>
          Date - {date ? date : dayjs().format('DD/MM/YYYY')}
        </Text>
        <View style={appStyles.rowCenter}>
          <Icon
            name="circle"
            color={
              attendanceData?.parsent == '1'
                ? SUCCESS_COLOR
                : attendanceData?.parsent == '2'
                ? WARNING_COLOR
                : ERROR_COLOR
            }
            size={20}
          />
          <Text ml={4} style={[attendanceStyles.leaveRequest, {fontSize: 13}]}>
            Status -{' '}
            {attendanceData?.parsent == '1'
              ? 'Present'
              : attendanceData?.parsent == '2'
              ? 'Halfday'
              : 'Absent'}
          </Text>
        </View>
      </View>
      <Text style={attendanceStyles.detailText}>
        Check In:{' '}
        {attendanceData?.check_in_time
          ? dayjs(attendanceData?.check_in_time).format('HH:mm')
          : '__ : __'}
      </Text>
      <Text style={attendanceStyles.detailText}>
        Check Out:{' '}
        {attendanceData?.check_out_time
          ? dayjs(attendanceData?.check_out_time).format('HH:mm')
          : '__ : __'}
      </Text>
    </View>
  );
};

const AttendenceScreen = () => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [halfdays, setHalfdays] = useState([]);
  const [selectedDate, setSelectedDate] = useState(
    dayjs().format('YYYY-MM-DD'),
  );
  const [regDate, setRegDate] = useState(null);
  const buttonGroupTitles = ['Today', 'This Month', 'All'];
  const updateIndex = index => {
    setSelectedIndex(index);
  };
  const route = useRoute();
  const {employee_id} = route.params;
  const {title} = route.params;
  const {user} = route.params;
  const getAttendanceHistory = useAdminStore(s => s.getAttendanceHistory);
  const attendanceHistoryDetails = useAdminStore(
    s => s.attendanceHistoryDetails,
  );

  const attendanceHistoryStatus = useAdminStore(s => s.attendanceHistoryStatus);
  const getAttendanceByDate = useAdminStore(s => s.getAttendanceByDate);
  const attendanceByDateDetails = useAdminStore(s => s.attendanceByDateDetails);

  const loading = attendanceHistoryStatus === STATUS.FETCHING;
  const [attendanceHistory, setAttendanceHistory] = useState([]);

  useEffect(() => {
    getAttendanceHistory(`attendancehistory/${employee_id}`).then(res => {
      const uniqueDates = Array.from(
        new Set(
          res?.data?.data?.attendancehistory[0]?.map(attendance =>
            dayjs(attendance.attendance_time).format('YYYY-MM-DD'),
          ),
        ),
      );
      const tmpHalfdays = res?.data?.data?.attendancehistory[0]
        ?.filter(
          att =>
            att.attendance_type === 'early' || att.attendance_type === 'cron',
        )
        .map(attendance =>
          dayjs(attendance.attendance_time).format('YYYY-MM-DD'),
        );
      setHalfdays(tmpHalfdays);
      setAttendanceHistory(uniqueDates);
      setRegDate(res?.data?.data?.employer_enrolldate);
    });
  }, []);
  useEffect(() => {
    getAttendanceByDate(`attendanceHistoryByDate/${employee_id}`, {
      attendance_date: selectedDate,
    });
  }, [selectedDate]);

  const missingDates = [];

  let currentDate = dayjs(regDate);
  let endDate = dayjs().format('YYYY-MM-DD');

  while (currentDate.isBefore(endDate) || currentDate.isSame(endDate)) {
    const formattedDate = currentDate.format('YYYY-MM-DD');

    if (!attendanceHistory.includes(formattedDate)) {
      missingDates.push(formattedDate);
    }

    currentDate = currentDate.add(1, 'day');
  }

  function getAllSundays(startDate, endSunDate) {
    const sundays = [];
    let currentDateForSun = dayjs(startDate).startOf('day');

    while (
      currentDateForSun.isBefore(endSunDate) ||
      currentDateForSun.isSame(endSunDate, 'day')
    ) {
      if (currentDateForSun.day() === 0) {
        sundays.push(currentDateForSun.format('YYYY-MM-DD'));
      }
      currentDateForSun = currentDateForSun.add(1, 'day');
    }

    return sundays;
  }

  const year = new Date().getFullYear();
  const startDate = dayjs(regDate).format('YYYY-MM-DD');
  const endSunDate = `${year + 1}-12-31`;

  const sundaysInRange = getAllSundays(startDate, endSunDate);
  const navigation = useNavigation();

  return (
    <BaseView>
      <Loader loading={loading} />
      <BackButton title={'Attendance'} />
      <ScrollView>
        <View style={attendanceStyles.mainView}>
          <View style={attendanceStyles.imageAndBtnContainer}>
            <View>
              <Text style={attendanceStyles.leaveSection}>
                Attendance Section
              </Text>
              <Text fs={12} color={WHITE}>
                {title}
              </Text>
            </View>
            {user === 'admin' && (
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate(ROUTES.SHOW_REPORT_SCREEN, {
                    attendanceHistoryDetails,
                  })
                }
                style={{
                  backgroundColor: WHITE,
                  borderRadius: 20,
                  paddingVertical: 3,
                  paddingHorizontal: 8,
                }}>
                <Text ta={'center'}>Show Report</Text>
              </TouchableOpacity>
            )}
          </View>

          <ButtonGroup
            containerStyle={attendanceStyles.btnGrpContStyle}
            textStyle={attendanceStyles.buttonGroupTextStyle}
            onPress={updateIndex}
            selectedIndex={selectedIndex}
            buttons={buttonGroupTitles}
            selectedButtonStyle={{backgroundColor: THEME_COLOR}}
          />
          {selectedIndex === 0 && sundaysInRange && (
            <MyCard
              date={selectedDate}
              attendanceData={attendanceByDateDetails}
              nameData={attendanceHistoryDetails}
            />
          )}

          {selectedIndex === 1 && (
            <>
              <CustomCalendar
                isMonth
                onDateSelect={date => setSelectedDate(date)}
                presents={attendanceHistory}
                absents={missingDates}
                halfdays={halfdays}
                sundays={sundaysInRange}
                regDate={regDate}
              />
              {selectedDate <= endDate && sundaysInRange && (
                <MyCard
                  date={selectedDate}
                  attendanceData={attendanceByDateDetails}
                  nameData={attendanceHistoryDetails}
                />
              )}
            </>
          )}
          {selectedIndex === 2 && (
            <>
              <CustomCalendar
                presents={attendanceHistory}
                absents={missingDates}
                halfdays={halfdays}
                sundays={sundaysInRange}
                onDateSelect={date => setSelectedDate(date)}
                regDate={regDate}
              />
              {selectedDate <= endDate && sundaysInRange && (
                <MyCard
                  date={selectedDate}
                  attendanceData={attendanceByDateDetails}
                  nameData={attendanceHistoryDetails}
                />
              )}
            </>
          )}
        </View>
      </ScrollView>
    </BaseView>
  );
};

export const attendanceStyles = StyleSheet.create({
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
  btnGrpContStyle: {
    borderRadius: 10,
    height: 30,
    width: WINDOW_WIDTH / 1.4,
    alignSelf: 'center',
    marginTop: 10,
  },
  buttonGroupTextStyle: {
    fontFamily: PRIMARY_BOLD,
    fontSize: FONT_SIZE.f13,
    padding: 0,
  },

  card: {
    ...appStyles.shadow,
    margin: 12,
    backgroundColor: WHITE,
    padding: 8,
    borderRadius: 10,
  },
  imgSpecs: {
    width: 50,
    height: 50,
  },
  detailContainer: {
    marginLeft: 10,
  },
  leaveRequest: {
    fontSize: 14,
    fontFamily: PRIMARY_SEMIBOLD,
    color: THEME_COLOR,
  },
  detailText: {
    fontSize: 12,
    fontFamily: PRIMARY_MEDIUM,
    color: THEME_COLOR,
  },
  borderLine: {
    height: 2,
    width: '100%',
    backgroundColor: THEME_COLOR,
    marginVertical: 6,
  },
});

export default AttendenceScreen;
