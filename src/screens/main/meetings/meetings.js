import React, {useCallback, useEffect, useRef, useState} from 'react';
import Text from '../../../components/customText';
import BaseView from '../../../components/baseView';
import {useQuery} from '@tanstack/react-query';
import {apis} from '../../../service/api';
import {STORAGE_KEYS, getData} from '../../../service/local_storage';
import {ScrollView} from 'react-native';
import {map} from 'lodash';
import MeetingCard from '../../../components/meetingCard';
import {RefreshControl} from 'react-native';
import Loader from '../../../components/loader';
import {RenderEmptyData} from '../../../components/renderEmptyData';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import Searchbar from '../../../components/searchbarComponent';
import {toLower, filter} from 'lodash';
import {Dialog, Icon} from '@rneui/themed';
import {StyleSheet} from 'react-native';
import {
  BACKGROUNDCOLOR,
  GRAY_COLOR,
  PRIMARY_BOLD,
  PRIMARY_SEMIBOLD,
  SECONDARY,
  THEME_COLOR,
  WARNING_COLOR,
  WHITE,
  WINDOW_WIDTH,
  appStyles,
} from '../../../theme';
import {TouchableOpacity} from 'react-native';
import {View} from 'react-native';
import CustomInput from '../../../components/customInput';
import {useAppStore} from '../../../store/useAppStore';
import dayjs from 'dayjs';
import {ICON_ORIGIN} from '../../../constants';
import MonthPicker from 'react-native-month-year-picker';
import {
  SelectMeetingTypeDialog,
  StaffSelectDialogMeetings,
} from '../../../components/staffSelectDialog';
import AbsBottomButton from '../../../components/absBottomButton';
import {ROUTES} from '../../../navigation/routes';
import DateTimePicker from 'react-native-modal-datetime-picker';

const MeetingsScreen = () => {
  const navigation = useNavigation();
  const [loginData, setLoginData] = useState(null);
  const [refresh, setRefresh] = useState(false);
  const firstTimeRef = useRef(true);
  const isMeetingManager = useAppStore(s => s.isMeetingManager);
  const [openDatePicker, setOpenDatePicker] = useState(false);
  const [isModalVisible, setModalVisible] = useState(false);
  const [filteredList, setFilteredList] = useState([]);
  const [searchStrings, setSearchStrings] = useState(null);
  const [selectedFilterCount, setSelectedFilterCount] = useState(0);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [staffDialog, setStaffDialog] = useState(false);
  const toggleStaffDialog = () => setStaffDialog(!staffDialog);
  const [selectedType, setSelectedType] = useState(null);
  const [typeDialog, setTypeDialog] = useState(false);
  const toggleTypeDialog = () => setTypeDialog(!typeDialog);
  const [month, setMonth] = useState(new Date());
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const showPicker = useCallback(value => setShowMonthPicker(value), []);
  const [filterDate, setFilterDate] = useState(null);
  const [done, setDone] = useState(false);
  const vendorId = useAppStore(s => s.vendorId);

  const {data: staffListData} = useQuery({
    queryKey: ['StaffListDataAtMeeting'],
    queryFn: async () => {
      const res = await apis.getAllStaff({
        VENDOR_ID: vendorId,
      });
      return res?.data?.data;
    },
    enabled: !!vendorId,
  });

  const onValueChange = useCallback(
    (event, newDate) => {
      const selectedDate = newDate || month;

      showPicker(false);
      setMonth(selectedDate);
    },
    [month, showPicker],
  );
  useEffect(() => {
    getData(STORAGE_KEYS.LOGIN_DATA)
      .then(retrievedData => {
        if (retrievedData) {
          setLoginData(retrievedData);
        } else {
          console.warn('No data found');
        }
      })
      .catch(error => {
        console.error('Error retrieving data:', error);
      });
  }, []);
  const {data, isLoading, refetch} = useQuery({
    queryKey: ['AllMeetings'],
    queryFn: async () => {
      const res = await apis.getAllMeetings({
        user_id: isMeetingManager ? 'admin' : loginData?.employer_id,
        company_id: loginData?.company_id,
      });
      return res?.data?.data;
    },
    enabled: !!loginData,
  });

  useEffect(() => {
    if (data) {
      let tempData = data;
      if (filterDate) {
        tempData = filter(
          tempData,
          d =>
            dayjs(d.SCHEDULE_DATE).format('YYYY-MM-DD') ===
            dayjs(filterDate).format('YYYY-MM-DD'),
        );
      } else if (month) {
        // Apply month filter only if specific date is not chosen
        tempData = filter(
          tempData,
          d => dayjs(d.SCHEDULE_DATE).format('M') === dayjs(month).format('M'),
        );
      }
      if (selectedType) {
        tempData = filter(tempData, d => d.status === selectedType);
      }
      if (selectedStaff) {
        tempData = filter(tempData, d => d.USER_ID === selectedStaff.ID);
      }

      if (searchStrings) {
        setFilteredList(
          filter(
            tempData,
            d =>
              toLower(d.ID).includes(toLower(searchStrings)) ||
              toLower(d.CLIENT_NAME).includes(toLower(searchStrings)) ||
              toLower(d.CLIENT_MOBILE).includes(toLower(searchStrings)),
          ),
        );
      } else {
        setFilteredList(tempData);
      }
    }
    const filters = [filterDate, selectedStaff, selectedType];
    const selectedCount = filters.reduce(
      (count, myFilter) => (myFilter ? count + 1 : count),
      0,
    );
    setSelectedFilterCount(selectedCount);
  }, [searchStrings, data, done, month]);
  useFocusEffect(
    useCallback(() => {
      if (firstTimeRef.current) {
        firstTimeRef.current = false;
        return;
      }
      refetch();
    }, [refresh]),
  );
  const total = filteredList?.length;
  const started = filteredList?.filter(s => s.status === 'started')?.length;
  const pending = filteredList?.filter(s => s.status === 'pending')?.length;
  const ended = filteredList?.filter(s => s.status === 'ended')?.length;
  const scheduled = filteredList?.filter(s => s.status === 'schedule')?.length;

  return (
    <BaseView>
      <View style={{...appStyles.rowSpread, marginHorizontal: 12}}>
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            justifyContent: 'space-between',
          }}>
          <View>
            <Text color={SECONDARY} ta={'center'} fs={16} ff={PRIMARY_BOLD}>
              {total}
            </Text>
            <Text ff={PRIMARY_SEMIBOLD}>Total</Text>
          </View>
          <View>
            <Text color={SECONDARY} ta={'center'} fs={16} ff={PRIMARY_BOLD}>
              {scheduled}
            </Text>
            <Text ff={PRIMARY_SEMIBOLD}>Scheduled</Text>
          </View>
          <View>
            <Text color={SECONDARY} ta={'center'} fs={16} ff={PRIMARY_BOLD}>
              {started}
            </Text>
            <Text ff={PRIMARY_SEMIBOLD}>Started</Text>
          </View>
          <View>
            <Text color={SECONDARY} ta={'center'} fs={16} ff={PRIMARY_BOLD}>
              {pending}
            </Text>
            <Text ff={PRIMARY_SEMIBOLD}>Pending</Text>
          </View>
          <View>
            <Text color={SECONDARY} ta={'center'} fs={16} ff={PRIMARY_BOLD}>
              {ended}
            </Text>
            <Text ff={PRIMARY_SEMIBOLD}>Ended</Text>
          </View>
        </View>
      </View>
      <TouchableOpacity
        onPress={() => showPicker(true)}
        style={[
          appStyles.rowSpread,
          {
            alignSelf: 'flex-end',
            marginTop: 10,
            borderWidth: 1,
            borderColor: THEME_COLOR,
            padding: 8,
            borderRadius: 10,
            marginRight: 16,
          },
        ]}>
        <Text mr={10} color={THEME_COLOR}>
          {dayjs(month).format('YYYY-MM')}
        </Text>
        <Icon
          name="calendar"
          color={THEME_COLOR}
          type={ICON_ORIGIN.FONT_AWESOME}
        />
      </TouchableOpacity>
      <Searchbar
        badgeValue={selectedFilterCount}
        value={searchStrings}
        onChangeText={txt => setSearchStrings(txt)}
        Placeholder={'Search id, name or mob. no.'}
        isAlsoFilter
        onClickFiter={() => setModalVisible(true)}
      />

      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingBottom: 80, flexGrow: 1}}
        refreshControl={
          <RefreshControl
            refreshing={false} // Set this to true to show the loading indicator
            onRefresh={() => {
              setFilterDate(null);
              setSelectedType(null);
              setSelectedStaff(null);
              refetch();
              setDone(!done);
            }}
          />
        }>
        <Loader loading={isLoading} />
        <RenderEmptyData
          myData={filteredList}
          textColor={THEME_COLOR}
          style={{marginTop: -60}}
        />
        {map(filteredList, i => (
          <MeetingCard
            key={i?.ID}
            meetingData={i}
            loginData={loginData}
            isMeetingManager={isMeetingManager}
            staffListData={staffListData}
            onDrop={() => setRefresh(!refresh)}
          />
        ))}
      </ScrollView>
      <AbsBottomButton
        title={'Create New Meeting'}
        onPress={() => navigation.navigate(ROUTES.NEW_MEETING_SCREEN)}
      />
      {showMonthPicker && (
        <MonthPicker onChange={onValueChange} value={month} />
      )}
      <Dialog
        isVisible={isModalVisible}
        transparent={true}
        onBackdropPress={() => setModalVisible(false)}
        overlayStyle={styles.dialogOverlay}
        animationType="slide">
        <TouchableOpacity
          onPress={() => setModalVisible(false)}
          style={styles.outerTouch}
        />
        <View style={styles.mainContainer}>
          <View
            style={{
              ...appStyles.rowSpread,
              backgroundColor: BACKGROUNDCOLOR,
              padding: 12,
              marginBottom: 20,
            }}>
            <Text style={appStyles.title}>Filters</Text>
            <View style={appStyles.rowSpread}>
              <TouchableOpacity
                onPress={() => {
                  setFilterDate(null);
                  setSelectedStaff(null);
                  setSelectedType(null);
                }}>
                <Text
                  color={WARNING_COLOR}
                  style={{...appStyles.subTitle, color: WARNING_COLOR}}
                  mr={10}>
                  Reset
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  setModalVisible(false);
                  setDone(!done);
                }}>
                <Text style={{...appStyles.subTitle, color: SECONDARY}} ml={10}>
                  Apply Filter
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.inputsContainer}>
            {isMeetingManager ? (
              <TouchableOpacity onPress={toggleStaffDialog}>
                <CustomInput
                  onChangeText={txt => setSelectedStaff(txt)}
                  value={selectedStaff?.NAME}
                  placeholder="Staff"
                  editable={false}
                  rightIcon={{
                    type: 'ant-design',
                    name: 'down',
                    size: 18,
                  }}
                  inputContainerStyle={styles.inputContainerStyle}
                />
              </TouchableOpacity>
            ) : null}
            <TouchableOpacity onPress={toggleTypeDialog}>
              <CustomInput
                onChangeText={txt => setSelectedType(txt)}
                value={selectedType}
                placeholder="Meeting Type"
                editable={false}
                rightIcon={{
                  type: 'ant-design',
                  name: 'down',
                  size: 18,
                }}
                inputContainerStyle={styles.inputContainerStyle}
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setOpenDatePicker(true)}>
              <CustomInput
                value={filterDate && dayjs(filterDate).format('YYYY-MM-DD')}
                editable={false}
                placeholder="Filter Date"
                inputContainerStyle={styles.inputContainerStyle}
                containerStyle={{zIndex: 1}}
                leftIcon={{
                  type: 'ant-design',
                  name: 'calendar',
                  size: 18,
                  color: GRAY_COLOR,
                }}
              />
            </TouchableOpacity>
          </View>
        </View>
      </Dialog>
      <DateTimePicker
        modal
        mode={'date'}
        isVisible={openDatePicker}
        date={filterDate ?? new Date()}
        onConfirm={res => {
          setOpenDatePicker(false);
          setFilterDate(res);
          setMonth(new Date());
        }}
        onCancel={() => {
          setOpenDatePicker(false);
        }}
        title={'Select filter date'}
      />
      <StaffSelectDialogMeetings
        visible={staffDialog}
        toggle={toggleStaffDialog}
        data={staffListData?.staffs}
        setSelectedValue={setSelectedStaff}
      />

      <SelectMeetingTypeDialog
        visible={typeDialog}
        toggle={toggleTypeDialog}
        data={['started', 'pending', 'ended']}
        setSelectedValue={setSelectedType}
      />
    </BaseView>
  );
};

const styles = StyleSheet.create({
  dialogOverlay: {
    width: WINDOW_WIDTH,
    justifyContent: 'flex-end',
    flex: 1,
    backgroundColor: 'transparent',
  },
  outerTouch: {
    backgroundColor: 'transparent',
    flex: 0.3,
    margin: -20,
  },
  mainContainer: {
    flex: 0.7,
    backgroundColor: WHITE,
    width: WINDOW_WIDTH,
    margin: -20,
  },
  inputsContainer: {
    marginTop: 20,
  },
  inputContainerStyle: {
    borderWidth: 1,
  },
});

export default MeetingsScreen;
