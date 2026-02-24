import {
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {useQuery} from '@tanstack/react-query';
import {apis} from '../../service/api';
import BaseView from '../../components/baseView';
import {RenderEmptyData} from '../../components/renderEmptyData';
import NotificationItem from '../../components/notificationItem';
import {getData, STORAGE_KEYS} from '../../service/local_storage';
import AbsBottomButton from '../../components/absBottomButton';
import {ROUTES} from '../../navigation/routes';
import {useAppStore} from '../../store/useAppStore';
import Searchbar from '../../components/searchbarComponent';
import dayjs from 'dayjs';
import {ButtonGroup, Dialog} from '@rneui/themed';
import {View} from 'react-native';
import {
  appStyles,
  BACKGROUNDCOLOR,
  GRAY_COLOR,
  PRIMARY_BOLD,
  SECONDARY,
  THEME_COLOR,
  WARNING_COLOR,
  WHITE,
  WINDOW_WIDTH,
} from '../../theme';
import Text from '../../components/customText';
import CustomInput from '../../components/customInput';
import Loader from '../../components/loader';
import MyAppLogo from '../../components/myLogo';
import {toLower, filter} from 'lodash';
import messaging from '@react-native-firebase/messaging';
import DateTimePicker from 'react-native-modal-datetime-picker';

const NotificationsScreen = () => {
  const navigation = useNavigation();
  const [loginData, setLoginData] = useState(null);
  const [filteredList, setFilteredList] = useState([]);
  const [filterDate, setFilterDate] = useState(null);
  const [openDatePicker, setOpenDatePicker] = useState(false);
  const [selectedFilterCount, setSelectedFilterCount] = useState(0);
  const [isModalVisible, setModalVisible] = useState(false);
  const [done, setDone] = useState(false);
  const [searchStrings, setSearchStrings] = useState(null);
  const isHr = useAppStore(s => s.isHr);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const firstTimeRef = useRef(true);
  const buttonGroupTitles = ['Sent', 'Received'];
  const updateIndex = index => {
    setSelectedIndex(index);
  };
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
  const userId = loginData?.employer_id;
  const {data: staffData} = useQuery({
    queryKey: ['AllStaffs'],
    queryFn: async () => {
      const res = await apis.employeeAttendance(
        `myemployees/${loginData?.employer_id}`,
      );
      return res?.data?.data;
    },
    enabled: !!loginData,
  });

  const {
    data: sentNotificationData,
    isLoading: sentNotificationsLoading,
    refetch: refetchSentNotifications,
  } = useQuery({
    queryKey: ['SendNotifications'],
    queryFn: async () => {
      const res = await apis.adminNotifications({
        sender_id: userId,
      });
      return res?.data?.data;
    },
    enabled: !!userId,
  });

  const {
    data: receivedNotificationData,
    isLoading: receivedNotificationsLoading,
    refetch: refetchReceivedNotifications,
  } = useQuery({
    queryKey: ['ReceivedNotifications'],
    queryFn: async () => {
      const res = await apis.adminNotifications({
        receiver_id: userId,
      });
      return res?.data?.data;
    },
    enabled: !!userId,
  });

  useEffect(() => {
    const NotificationData = isHr
      ? selectedIndex === 0
        ? sentNotificationData
        : receivedNotificationData
      : receivedNotificationData;
    if (NotificationData) {
      let tempData = NotificationData;
      if (filterDate) {
        tempData = filter(
          tempData,
          d =>
            dayjs(d.created_at).format('YYYY-MM-DD') ===
            dayjs(filterDate).format('YYYY-MM-DD'),
        );
      }

      if (searchStrings) {
        setFilteredList(
          filter(
            tempData,
            d =>
              toLower(d.massage).includes(toLower(searchStrings)) ||
              toLower(d.sender_name).includes(toLower(searchStrings)),
          ),
        );
      } else {
        setFilteredList(tempData);
      }
    }
    const filters = [filterDate];
    const selectedCount = filters.reduce(
      (count, myFilter) => (myFilter ? count + 1 : count),
      0,
    );
    setSelectedFilterCount(selectedCount);
  }, [
    searchStrings,
    done,
    selectedIndex,
    receivedNotificationData,
    sentNotificationData,
    isHr,
    filterDate,
  ]);

  useEffect(() => {
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      // console.log('Message received', remoteMessage);
      // refetchNotifications();
      refetchReceivedNotifications();
      refetchSentNotifications();
    });

    return unsubscribe;
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (firstTimeRef.current) {
        firstTimeRef.current = false;
        return;
      }
      refetchSentNotifications();
    }, []),
  );

  return (
    <BaseView>
      <MyAppLogo />
      <Loader
        loading={sentNotificationsLoading || receivedNotificationsLoading}
      />
      {isHr ? (
        <ButtonGroup
          containerStyle={styles.btnGrpContStyle}
          textStyle={styles.buttonGroupTextStyle}
          onPress={updateIndex}
          selectedIndex={selectedIndex}
          buttons={buttonGroupTitles}
          selectedButtonStyle={{backgroundColor: THEME_COLOR}}
        />
      ) : null}

      <Searchbar
        badgeValue={selectedFilterCount}
        value={searchStrings}
        onChangeText={txt => setSearchStrings(txt)}
        Placeholder={'Search here'}
        isAlsoFilter
        onClickFiter={() => setModalVisible(true)}
      />
      <ScrollView
        contentContainerStyle={styles.scrollContainerStyle}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={false} // Set this to true to show the loading indicator
            onRefresh={() => {
              refetchReceivedNotifications();
              refetchSentNotifications();
            }}
          />
        }>
        <RenderEmptyData
          myData={filteredList}
          style={styles.renderEmptyStyle}
          text={'No notifications found!'}
          textColor={THEME_COLOR}
        />
        <NotificationItem
          NotificationData={filteredList}
          isHr={isHr}
          loginData={loginData}
        />
      </ScrollView>
      {isHr ? (
        <AbsBottomButton
          title={'Add Notification'}
          screen={ROUTES.UPDATE_NOTICE_BOARD}
          onPress={() =>
            navigation.navigate(ROUTES.ADD_NOTIFICATION, {loginData, staffData})
          }
        />
      ) : null}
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
            <TouchableOpacity
              onPress={() => {
                setOpenDatePicker(true);
              }}>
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
        }}
        onCancel={() => {
          setOpenDatePicker(false);
        }}
        maximumDate={dayjs().toDate()}
        title={'Select filter date'}
      />
    </BaseView>
  );
};

const styles = StyleSheet.create({
  scrollContainerStyle: {
    flexGrow: 1,
    paddingTop: 12,
    paddingBottom: 100,
    paddingHorizontal: 4,
  },
  renderEmptyStyle: {
    marginTop: -60,
  },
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
  btnGrpContStyle: {
    borderRadius: 10,
    marginHorizontal: 16,
    marginTop: 16,
  },
  buttonGroupTextStyle: {
    fontFamily: PRIMARY_BOLD,
    fontSize: 13,
  },
  labelText: {
    color: THEME_COLOR,
    marginLeft: 13,
    marginVertical: 4,
    fontSize: 14,
  },
});

export default NotificationsScreen;
