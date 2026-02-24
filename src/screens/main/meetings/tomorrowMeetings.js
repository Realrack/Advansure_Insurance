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
import {Dialog} from '@rneui/themed';
import {StyleSheet} from 'react-native';
import {
  BACKGROUNDCOLOR,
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
import {
  SelectMeetingTypeDialog,
  StaffSelectDialogMeetings,
} from '../../../components/staffSelectDialog';
import AbsBottomButton from '../../../components/absBottomButton';
import {ROUTES} from '../../../navigation/routes';
import dayjs from 'dayjs';

const TomorrowMeetings = () => {
  const navigation = useNavigation();
  const [refresh, setRefresh] = useState(false);
  const [loginData, setLoginData] = useState(null);
  const firstTimeRef = useRef(true);
  const isMeetingManager = useAppStore(s => s.isMeetingManager);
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
  const vendorId = useAppStore(s => s.vendorId);

  const [done, setDone] = useState(false);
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
    queryKey: ['TomorrowMeetings'],
    queryFn: async () => {
      const res = await apis.getTodayMeetings({
        user_id:
          loginData?.employer_position_id === 'admin' || isMeetingManager
            ? 'admin'
            : loginData?.employer_id,
        company_id: loginData?.company_id,
        schedule_date: dayjs().add(1, 'day').format('YYYY-MM-DD'),
      });
      return res?.data?.data;
    },
    enabled: !!loginData,
  });

  useEffect(() => {
    if (data) {
      let tempData = data;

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
    const filters = [selectedStaff, selectedType];
    const selectedCount = filters.reduce(
      (count, myFilter) => (myFilter ? count + 1 : count),
      0,
    );
    setSelectedFilterCount(selectedCount);
  }, [searchStrings, data, done]);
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
            {isMeetingManager || loginData?.employer_position_id === 'admin' ? (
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
          </View>
        </View>
      </Dialog>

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

export default TomorrowMeetings;
