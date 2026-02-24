import {View, ScrollView, StyleSheet, TouchableOpacity} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import BaseView from '../../components/baseView';
import BackButton from '../../components/backButton';
import {PRIMARY_SEMIBOLD, THEME_COLOR, WHITE, appStyles} from '../../theme';
import Text from '../../components/customText';
import {attendanceStyles} from './attendence';
import {useUserStore} from '../../store/useUserStore';
import {useNavigation, useRoute} from '@react-navigation/native';
import dayjs from 'dayjs';
import Loader from '../../components/loader';
import {ICON_ORIGIN, STATUS} from '../../constants';
import MonthPicker from 'react-native-month-year-picker';
import {Icon} from '@rneui/themed';
import {RenderEmptyData} from '../../components/renderEmptyData';

const ReportCard = ({attendanceData}) => {
  return (
    <View style={attendanceStyles.card}>
      <View style={appStyles.rowSpread}>
        <Text style={[attendanceStyles.leaveRequest, {fontSize: 13}]}>
          Date -{' '}
          {attendanceData?.attendance_in_time
            ? dayjs(attendanceData?.attendance_in_time).format('DD/MM/YYYY')
            : dayjs().format('DD/MM/YYYY')}
        </Text>
      </View>
      <Text style={attendanceStyles.detailText}>
        Check In:{' '}
        {attendanceData?.attendance_in_time
          ? dayjs(attendanceData?.attendance_in_time).format('HH:mm')
          : '__ : __'}
      </Text>
      <Text style={attendanceStyles.detailText}>
        Check Out:{' '}
        {attendanceData?.attendance_out_time
          ? dayjs(attendanceData?.attendance_out_time).format('HH:mm')
          : '__ : __'}
      </Text>
    </View>
  );
};

const ShowReportScreen = () => {
  const getReportData = useUserStore(s => s.getReportData);
  const getReportDetails = useUserStore(s => s.getReportDetails);
  const getReportStatus = useUserStore(s => s.getReportStatus);

  const [filterdData, setFilteredData] = useState(null);

  const loading = getReportStatus === STATUS.FETCHING;
  const {attendanceHistoryDetails} = useRoute().params;

  const [date, setDate] = useState(new Date());
  const [show, setShow] = useState(false);
  const showPicker = useCallback(value => setShow(value), []);

  const onValueChange = useCallback(
    (event, newDate) => {
      const selectedDate = newDate || date;

      showPicker(false);
      setDate(selectedDate);
    },
    [date, showPicker],
  );

  useEffect(() => {
    getReportData(
      `attendanceReport/${attendanceHistoryDetails?.employer_id}`,
    ).then(res => {
      if (res?.data?.data) {
        setFilteredData(
          res?.data?.data?.attendancehistory?.filter(
            d =>
              dayjs(d?.attendance_in_time).format('YYYY-MM') ===
              dayjs(date).format('YYYY-MM'),
          ),
        );
      }
    });
  }, [date]);

  return (
    <BaseView>
      <Loader loading={loading} />
      <BackButton title={'Attendance Report'} />
      <View style={styles.mainView}>
        <View style={styles.imageAndBtnContainer}>
          <View>
            <Text style={styles.leaveSection}>Attendance Section</Text>
            <Text fs={12} color={WHITE}>
              Get Attendance report here
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => showPicker(true)}
            style={[
              appStyles.rowSpread,
              {
                alignSelf: 'flex-start',
                borderWidth: 1,
                borderColor: WHITE,
                padding: 8,
                borderRadius: 10,
              },
            ]}>
            <Text mr={10} color={WHITE}>
              {dayjs(date).format('YYYY-MM')}
            </Text>
            <Icon
              name="calendar"
              color={WHITE}
              type={ICON_ORIGIN.FONT_AWESOME}
            />
            {/* <Text ta={'center'}>Show Report</Text> */}
          </TouchableOpacity>
        </View>
        <ScrollView>
          {show && (
            <MonthPicker
              onChange={onValueChange}
              value={date}
              maximumDate={new Date()}
            />
          )}
          <RenderEmptyData
            myData={filterdData}
            text={'No Data found'}
            textColor={THEME_COLOR}
          />
          {filterdData?.map(item => (
            <ReportCard key={item?.attendance_in_time} attendanceData={item} />
          ))}
        </ScrollView>
      </View>
    </BaseView>
  );
};

const styles = StyleSheet.create({
  mainView: {
    ...appStyles.shadow,
    backgroundColor: WHITE,
    borderRadius: 10,
    margin: 12,
    marginBottom: 120,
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
});

export default ShowReportScreen;
