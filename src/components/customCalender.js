import React, {useState} from 'react';
import {StyleSheet, View} from 'react-native';
import {Icon} from '@rneui/themed';
import dayjs from 'dayjs';
import {Calendar} from 'react-native-calendars';
import {
  WHITE,
  PRIMARY,
  PRIMARY_REGULAR,
  PRIMARY_SEMIBOLD,
  ERROR_COLOR,
  SUCCESS_COLOR,
  appStyles,
  THEME_COLOR,
  PRIMARY_BOLD,
  WARNING_COLOR,
} from '../theme';
import {ICON_ORIGIN} from '../constants';
import Text from './customText';

const convertArrayToMarkedDates = (datesArray, color) => {
  const markedDatesObject = {};
  datesArray?.forEach(date => {
    markedDatesObject[date] = {
      selected: true,
      selectedColor: color,
    };
  });
  return markedDatesObject;
};

const CustomCalendar = ({
  isMonth,
  onDateSelect,
  presents,
  absents,
  halfdays,
  sundays,
  regDate,
}) => {
  const [selected, setSelected] = useState([]);
  const date = dayjs();

  const customLeftArrow = () => (
    <View>
      <Icon
        name="chevron-left"
        type={ICON_ORIGIN.ENTYPO}
        size={24}
        color="black"
      />
    </View>
  );

  const customRightArrow = () => (
    <View>
      <Icon
        type={ICON_ORIGIN.ENTYPO}
        name="chevron-right"
        size={24}
        color="black"
      />
    </View>
  );

  const year = new Date().getFullYear();
  const startDate = dayjs(regDate).format('YYYY-MM-DD');
  const endDate = `${year + 1}-12-31`;

  const markedDates = {
    ...convertArrayToMarkedDates(absents, ERROR_COLOR),
    ...convertArrayToMarkedDates(sundays, '#175abdff'),
    ...convertArrayToMarkedDates(presents, SUCCESS_COLOR),
    ...convertArrayToMarkedDates(halfdays, WARNING_COLOR),
    ...convertArrayToMarkedDates(selected, 'purple'),
  };

  return (
    <>
      <Calendar
        firstDay={1}
        theme={{
          backgroundColor: WHITE,
          calendarBackground: WHITE,
          textSectionTitleColor: '#b6c1cd',
          selectedDayBackgroundColor: PRIMARY,
          selectedDayTextColor: '#ffffff',
          todayTextColor: PRIMARY,
          dayTextColor: '#2d4150',
          textDayFontFamily: PRIMARY_REGULAR,
          textDayHeaderFontFamily: PRIMARY_REGULAR,
          textMonthFontFamily: PRIMARY_SEMIBOLD,
        }}
        maxDate={endDate}
        minDate={startDate}
        style={styles.calenderStyle}
        renderArrow={direction =>
          direction === 'left' ? customLeftArrow() : customRightArrow()
        }
        hideArrows={isMonth ? true : false}
        current={date.format('YYYY-MM-DD')}
        onDayPress={day => {
          setSelected([day.dateString]);
          onDateSelect(day.dateString);
        }}
        markedDates={markedDates}
        hideExtraDays={true}
      />
      <View style={{...appStyles.rowSpread, marginTop: 30}}>
        <View style={[styles.hintCont]}>
          <Text style={styles.circledText} />
          <Text style={styles.hintText}>Absents</Text>
        </View>
        <View style={styles.hintCont}>
          <Text
            style={[styles.circledText, {backgroundColor: SUCCESS_COLOR}]}
          />
          <Text style={styles.hintText}>Presents</Text>
        </View>
        <View style={styles.hintCont}>
          <Text
            style={[styles.circledText, {backgroundColor: WARNING_COLOR}]}
          />
          <Text style={styles.hintText}>Halfday</Text>
        </View>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  calenderStyle: {
    height: 350,
    // marginBottom: 30,
  },
  hintCont: {
    ...appStyles.row,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  circledText: {
    backgroundColor: ERROR_COLOR,
    width: 32,
    height: 32,
    borderRadius: 16,
    textAlign: 'center',
    textAlignVertical: 'center',
    color: WHITE,
    alignSelf: 'center',
    fontFamily: PRIMARY_BOLD,
  },
  hintText: {
    color: THEME_COLOR,
    marginLeft: 10,
    fontFamily: PRIMARY_SEMIBOLD,
  },
});

export default CustomCalendar;
