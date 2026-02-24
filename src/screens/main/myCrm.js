/* eslint-disable react-hooks/exhaustive-deps */
import {FlatList, StyleSheet, TouchableOpacity} from 'react-native';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import BaseView from '../../components/baseView';
import {
  BACKGROUNDCOLOR,
  ERROR_COLOR,
  GRAY_COLOR,
  PRIMARY_SEMIBOLD,
  SUCCESS_COLOR,
  THEME_COLOR,
  WARNING_COLOR,
  WHITE,
  WINDOW_HEIGHT,
  WINDOW_WIDTH,
  appStyles,
} from '../../theme';
import Text from '../../components/customText';
import {Badge, ButtonGroup, Icon} from '@rneui/themed';
import {ROUTES} from '../../navigation/routes';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {ICON_ORIGIN} from '../../constants';
import {Modal} from 'react-native';
import {View} from 'react-native';
import {leadStyles} from './MyCrm/Leads/myLeads';
import dayjs from 'dayjs';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import CustomInput from '../../components/customInput';
import {Controller, useForm} from 'react-hook-form';
import {YearSelectDialog} from '../../components/staffSelectDialog';
import MyAppLogo from '../../components/myLogo';
import Loader from '../../components/loader';
import {PERMISSIONS, RESULTS, check, request} from 'react-native-permissions';
import {RefreshControl} from 'react-native';
import {RenderEmptyData} from '../../components/renderEmptyData';
import {useAppStore} from '../../store/useAppStore';
import {useMutation, useQuery} from '@tanstack/react-query';
import {apis} from '../../service/api';
import CustomButton from '../../components/customButton';
import {showSuccessToast} from '../../utils/ToastManager';
import {attendanceStyles} from './attendence';

const MyCrmScreen = () => {
  function generateData() {
    const currentYear = new Date().getFullYear();
    const data = [];
    for (let i = 0; i < 2; i++) {
      const startYear = currentYear - i;
      const financialYear = `${startYear}-${startYear + 1}`;
      const fromDate = `${startYear}-04-01`;
      const toDate = `${startYear + 1}-03-31`;
      const entry = {
        ID: i + 1,
        FINANCIAL_YEAR: financialYear,
        FROM_DATE: fromDate,
        TO_DATE: toDate,
      };

      data.push(entry);
    }
    return data;
  }
  const dataArray = generateData();
  const navigation = useNavigation();
  const [modalVisible, setModalVisible] = useState(false);
  const [refresh, setRefresh] = useState(false);
  const [LeadData] = useState({
    financialYear: null,
  });
  const {control, setValue, getValues} = useForm({
    defaultValues: LeadData,
  });
  const [selectedYear, setSelectedYear] = useState([]);
  const [yearDialog, setYearDialog] = useState(false);
  const toggleYearDialog = () => setYearDialog(!yearDialog);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [openFromDatePicker, setOpenFromDatePicker] = useState(false);
  const [openToDatePicker, setOpenToDatePicker] = useState(false);
  const isAdmin = useAppStore(s => s.isAdmin);
  const userId = useAppStore(s => s.userId);
  const isTeamLeader = useAppStore(s => s.isTeamLeader);
  const vendorId = useAppStore(s => s.vendorId);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const buttonGroupTitles = ['This Month', 'This Year'];
  const updateIndex = index => {
    setSelectedIndex(index);
  };
  const [selectedFilterCount, setSelectedFilterCount] = useState(0);
  const setSalesStatus = useAppStore(s => s.setSalesStatus);
  const [done, setDone] = useState(false);
  const firstTimeRef = React.useRef(true);
  const currentDate = dayjs(); // Get current date
  const currentYear = dayjs().year();
  const firstDayOfMonth = currentDate.startOf('month').format('YYYY-MM-DD'); // First day of the current month
  const lastDayOfMonth = currentDate.endOf('month').format('YYYY-MM-DD');
  const controllerRef = useRef(new AbortController());
  useFocusEffect(
    useCallback(() => {
      // Create a new AbortController when the screen is focused
      if (firstTimeRef.current) {
        firstTimeRef.current = false;
      } else {
        controllerRef.current = new AbortController();
      }
      return () => {
        // Abort request when screen is unfocused
        controllerRef.current.abort();
      };
    }, [refresh, done, selectedIndex]),
  );

  const currentFinancialYear0 = currentDate.isBefore(
    dayjs(`${currentYear}-04-01`),
  )
    ? currentYear - 1
    : currentYear;
  const currentFinancialYear1 = currentDate.isBefore(
    dayjs(`${currentYear}-04-01`),
  )
    ? currentYear
    : currentYear + 1;
  useEffect(() => {
    const data = getValues();

    if (data?.financialYear && selectedYear) {
      setFromDate(selectedYear.FROM_DATE);
      setToDate(selectedYear.TO_DATE);
    }
  }, [selectedYear, getValues('financialYear')]);

  const requestMultiplePermissions = async () => {
    const callPhonePermissionStatus = await check(
      PERMISSIONS.ANDROID.CALL_PHONE,
    );
    const readCallLogPermissionStatus = await check(
      PERMISSIONS.ANDROID.READ_CALL_LOG,
    );

    if (
      callPhonePermissionStatus === RESULTS.GRANTED &&
      readCallLogPermissionStatus === RESULTS.GRANTED
    ) {
      // Both permissions are granted
    } else {
      // Request permissions that are not granted
      if (callPhonePermissionStatus !== RESULTS.GRANTED) {
        await request(PERMISSIONS.ANDROID.CALL_PHONE);
      }

      if (readCallLogPermissionStatus !== RESULTS.GRANTED) {
        await request(PERMISSIONS.ANDROID.READ_CALL_LOG);
      }
    }
  };
  useEffect(() => {
    requestMultiplePermissions();
  }, []);
  const {data, isLoading, refetch, isRefetching} = useQuery({
    queryKey: ['CRMDashboard'],
    queryFn: async () => {
      const res = await apis.crmDashboard(
        {
          VENDOR_ID: vendorId,
          STAFF_ID: userId,
          DATE_FROM: fromDate
            ? dayjs(fromDate).format('YYYY-MM-DD')
            : selectedIndex === 1
            ? `${currentFinancialYear0}-04-01`
            : firstDayOfMonth,
          DATE_TO: toDate
            ? dayjs(toDate).format('YYYY-MM-DD')
            : selectedIndex === 1
            ? `${currentFinancialYear1}-03-31`
            : lastDayOfMonth,
          TARGET_MONTH:
            selectedIndex === 0 ? currentDate.format('MMMM YYYY') : null,
          TARGET_YEAR:
            selectedIndex === 1
              ? `April ${currentFinancialYear0},May ${currentFinancialYear0},June ${currentFinancialYear0},July ${currentFinancialYear0},August ${currentFinancialYear0},September ${currentFinancialYear0},October ${currentFinancialYear0},November ${currentFinancialYear0},December ${currentFinancialYear0},January ${currentFinancialYear1},February ${currentFinancialYear1},March ${currentFinancialYear1}`
              : null,
        },
        controllerRef.current.signal,
      );
      setSalesStatus(res?.data?.data?.vendor_details[0]?.CRM_SELES == 1);
      return res.data;
    },
    enabled: !!(
      vendorId &&
      userId &&
      currentFinancialYear0 &&
      currentFinancialYear1 &&
      currentDate &&
      controllerRef.current.signal
    ),
    onCancel: () => {
      controllerRef.current.abort();
    },
  });
  const {mutate: getIndiaMartData, isPending: indiaPending} = useMutation({
    mutationFn: async payload => {
      const res = await apis.getIndiaMartData(payload);
      return res.data;
    },
    onSuccess: data => {
      if (data?.type === 'success') {
        showSuccessToast(data?.message);
        // navigation.goBack();
        setRefresh(!refresh);
      } else {
        // showErrorToast(data?.message);
      }
    },
  });
  useFocusEffect(
    React.useCallback(() => {
      if (firstTimeRef.current) {
        firstTimeRef.current = false;
      } else {
        const fieldData = getValues();
        refetch();
        const filters = [fieldData?.financialYear, fromDate, toDate];
        const selectedCount = filters.reduce(
          (count, filter) => (filter ? count + 1 : count),
          0,
        );
        setSelectedFilterCount(selectedCount);
        return () => {
          // Abort request when screen is unfocused
          controllerRef.current.abort();
        };
      }
    }, [done, refresh, selectedIndex, refetch, controllerRef]),
  );
  const CardArray = [
    {
      ID: 1,
      TITLE: 'Telecalling',
      ONPRESS: ROUTES.MY_TELECALLING_SCREEN,
      text: data?.data?.total_telecallings,
      isVisible:
        isAdmin || data?.data?.staff_permissions?.includes('telecalling'),
    },
    {
      ID: 2,
      TITLE: 'Leads',
      ONPRESS: ROUTES.MY_LEADS_SCREEN,
      text: data?.data?.total_leads,
      isVisible: isAdmin || data?.data?.staff_permissions?.includes('leads'),
    },
    {
      ID: 3,
      TITLE: 'Customers',
      ONPRESS: ROUTES.MY_CUSTOMERS_SCREEN,
      text: data?.data?.total_customers,
      isVisible: isAdmin || data?.data?.staff_permissions?.includes('customer'),
    },
    {
      ID: 4,
      TITLE: 'Proposals',
      ONPRESS: ROUTES.PROPOSAL_SCREEN_HOME,
      text: data?.data?.total_proposals,
      isVisible:
        data?.data?.vendor_details[0]?.CRM_SELES === '1' &&
        (isAdmin || data?.data?.staff_permissions?.includes('purposal')),
    },
    {
      ID: 5,
      TITLE: 'Sales',
      ONPRESS: ROUTES.SALES_NAVIGTOR,
      text: data?.data?.total_payment,
      isVisible: isAdmin && data?.data?.vendor_details[0]?.CRM_SELES === '1',
    },
    {
      ID: 6,
      TITLE: 'My Tasks',
      ONPRESS: ROUTES.MY_TASKS_SCREEN,
      text: data?.data?.mytasksnum,
      isVisible: isAdmin || data?.data?.staff_permissions?.includes('tasks'),
    },
    {
      ID: 7,
      TITLE: 'Invoices',
      ONPRESS: ROUTES.INVOICES_SCREEN_HOME,
      text: data?.data?.total_invoices,
      isVisible:
        data?.data?.vendor_details[0]?.CRM_SELES === '1' &&
        (isAdmin || data?.data?.staff_permissions?.includes('invoice')),
    },
    {
      ID: 10,
      TITLE: 'Payments',
      ONPRESS: ROUTES.PAYMENTS_SCREEN_HOME,
      text: data?.data?.total_payment,
      isVisible:
        data?.data?.vendor_details[0]?.CRM_SELES === '1' &&
        (isAdmin || data?.data?.staff_permissions?.includes('payments')),
    },
    {
      ID: 9,
      TITLE: 'Expenses',
      ONPRESS: ROUTES.EXPANSES_SCREEN,
      text: data?.data?.total_expenses ?? 0,
      isVisible: isAdmin && data?.data?.vendor_details[0]?.CRM_SELES === '1',
    },
    // {
    //   ID: 11,
    //   TITLE: 'Target',
    //   ONPRESS: '',
    //   text: data?.data?.TARGETS,
    //   isVisible: isAdmin || data?.data?.staff_permissions?.includes('payments'), // Assuming 'payments' permission controls 'Target' visibility
    // },
    // {
    //   ID: 12,
    //   TITLE: 'Remaining Target',
    //   ONPRESS: '',
    //   text: data?.data?.TARGETS_REMAINIG,
    //   isVisible: isAdmin || data?.data?.staff_permissions?.includes('payments'), // Assuming 'items' permission controls 'Remaining Target' visibility
    // },
  ];
  const visibleCards = CardArray.filter(item => item.isVisible);
  return (
    <BaseView>
      <Loader loading={isLoading || isRefetching} />
      <MyAppLogo />
      {isAdmin && data?.data?.vendor_details[0]?.INDIAMART_ID && (
        <CustomButton
          title={'Refresh Indiamart Data'}
          containerStyle={{marginHorizontal: 25, marginTop: 20}}
          buttonStyle={{backgroundColor: SUCCESS_COLOR}}
          onPress={() => {
            getIndiaMartData({
              VENDOR_ID: vendorId,
            });
          }}
          loading={indiaPending}
        />
      )}
      <View style={{...appStyles.rowSpread, alignItems: 'center'}}>
        <ButtonGroup
          containerStyle={{
            borderRadius: 10,
            height: 40,
            alignSelf: 'center',
            marginTop: 10,
            width: WINDOW_WIDTH / 2,
          }}
          textStyle={attendanceStyles.buttonGroupTextStyle}
          onPress={updateIndex}
          selectedIndex={selectedIndex}
          buttons={buttonGroupTitles}
          selectedButtonStyle={{backgroundColor: THEME_COLOR}}
        />
        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          style={{
            ...appStyles.row,
            borderWidth: 1,
            borderColor: THEME_COLOR,
            borderRadius: 5,
            justifyContent: 'center',
            alignItems: 'center',
            // alignSelf: 'flex-end',
            paddingHorizontal: 8,
            paddingVertical: 5,
            marginTop: 20,
            marginBottom: 20,
            marginRight: 16,
          }}>
          <Text style={appStyles.subTitle} mr={10}>
            Filter
          </Text>
          <Icon name="options-outline" type={ICON_ORIGIN.IONICON} />
          <Badge
            value={selectedFilterCount.toString()}
            containerStyle={{
              position: 'absolute',
              top: -6,
              right: -6,
            }}
            badgeStyle={{backgroundColor: ERROR_COLOR}}
          />
        </TouchableOpacity>
      </View>

      <FlatList
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={false} // Set this to true to show the loading indicator
            onRefresh={() => setRefresh(!refresh)}
          />
        }
        key={visibleCards?.length}
        numColumns={2}
        contentContainerStyle={{flexGrow: 1}}
        data={visibleCards}
        style={{paddingHorizontal: 4}}
        ListFooterComponent={
          visibleCards?.length > 0
            ? () => (
                <>
                  {data?.data?.vendor_details[0]?.CRM_SELES === '1' ? (
                    <View style={styles.card}>
                      <View style={appStyles.rowCenter}>
                        <Text style={appStyles.subTitle} ta={'center'}>
                          Target
                        </Text>
                      </View>
                      <View style={appStyles.rowCenter}>
                        <Text
                          style={{
                            color: ERROR_COLOR,
                            fontSize: 20,
                            textShadowColor: 'rgba(0, 0, 0, 0.3)',
                            textShadowOffset: {width: 1, height: 1},
                            textShadowRadius: 10,
                            padding: 0,
                            paddingBottom: 4,
                            fontFamily: PRIMARY_SEMIBOLD,
                          }}>
                          {data?.data?.NEW_TOTAL_TARGETS}
                        </Text>
                        <Text
                          fs={20}
                          ff={PRIMARY_SEMIBOLD}
                          color={THEME_COLOR}>{` / `}</Text>
                        <Text
                          style={{
                            color: SUCCESS_COLOR,
                            fontSize: 20,
                            textShadowColor: 'rgba(0, 0, 0, 0.3)',
                            textShadowOffset: {width: 1, height: 1},
                            textShadowRadius: 10,
                            padding: 0,
                            paddingBottom: 4,
                            fontFamily: PRIMARY_SEMIBOLD,
                          }}>
                          {data?.data?.NEW_TOTAL_ACHIVEDAMT}
                        </Text>
                      </View>
                    </View>
                  ) : null}

                  <TouchableOpacity
                    style={styles.card}
                    onPress={() =>
                      navigation.navigate(ROUTES.SHOW_CALL_REPORT)
                    }>
                    <Text
                      style={appStyles.subTitle}
                      pt={14}
                      pb={14}
                      ta={'center'}>
                      {isTeamLeader ? 'Team' : 'My'} Telecalling Report
                    </Text>
                  </TouchableOpacity>
                </>
              )
            : null
        }
        renderItem={({item, index}) => (
          <TouchableOpacity
            style={styles.card}
            disabled={!item?.ONPRESS}
            onPress={() => {
              navigation.navigate(item?.ONPRESS);
            }}>
            <Text style={appStyles.subTitle} ta={'center'}>
              {item?.TITLE}
            </Text>

            <Text
              style={{
                color: '#27ae60',
                fontSize: 20,
                textShadowColor: 'rgba(0, 0, 0, 0.3)',
                textShadowOffset: {width: 1, height: 1},
                textShadowRadius: 10,
                padding: 0,
                paddingBottom: 4,
                fontFamily: PRIMARY_SEMIBOLD,
              }}>
              {item?.text ?? '0'}
            </Text>
          </TouchableOpacity>
        )}
      />
      <RenderEmptyData
        myData={visibleCards}
        text={"You don't have any permissions"}
        textColor={THEME_COLOR}
        style={{marginTop: -WINDOW_HEIGHT}}
      />
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}>
        <TouchableOpacity
          style={leadStyles.modalContainer}
          onPress={() => {
            setModalVisible(false);
          }}>
          <TouchableOpacity style={leadStyles.modal} activeOpacity={1}>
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
                    setValue('financialYear', null);
                    setSelectedYear(null), setFromDate(null);
                    setToDate(null);
                  }}>
                  <Text
                    style={{...appStyles.subTitle, color: WARNING_COLOR}}
                    mr={10}>
                    Reset
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    setDone(!done);
                    setModalVisible(false);
                  }}>
                  <Text
                    style={{...appStyles.subTitle, color: SUCCESS_COLOR}}
                    ml={10}>
                    Apply Filter
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View
              style={{
                ...appStyles.row,
                paddingHorizontal: 12,
              }}>
              <Controller
                control={control}
                rules={{
                  required: true,
                }}
                render={({field: {onChange, onBlur, value}}) => (
                  <TouchableOpacity
                    style={[leadStyles.containerStyle, {alignSelf: 'center'}]}
                    onPress={() => {
                      setYearDialog(true);
                    }}>
                    <CustomInput
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value?.FINANCIAL_YEAR}
                      placeholder="Financial Year"
                      editable={false}
                      rightIcon={{type: 'ant-design', name: 'down', size: 18}}
                      inputContainerStyle={leadStyles.inputContainerStyle}
                    />
                  </TouchableOpacity>
                )}
                name="financialYear"
                defaultValue=""
              />
            </View>
            <View
              style={{
                ...appStyles.rowSpread,
                paddingHorizontal: 12,
              }}>
              <TouchableOpacity
                style={leadStyles.containerStyle}
                onPress={() => {
                  setOpenFromDatePicker(true);
                }}>
                <CustomInput
                  value={fromDate && dayjs(fromDate).format('YYYY-MM-DD')}
                  editable={false}
                  placeholder="From Date"
                  inputContainerStyle={leadStyles.inputContainerStyle}
                  containerStyle={{zIndex: 1}}
                  leftIcon={{
                    type: 'ant-design',
                    name: 'calendar',
                    size: 18,
                    color: GRAY_COLOR,
                  }}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={leadStyles.containerStyle}
                onPress={() => {
                  setOpenToDatePicker(true);
                }}>
                <CustomInput
                  value={toDate && dayjs(toDate).format('YYYY-MM-DD')}
                  placeholder="To Date"
                  editable={false}
                  containerStyle={{zIndex: 1}}
                  leftIcon={{
                    type: 'ant-design',
                    name: 'calendar',
                    size: 18,
                    color: GRAY_COLOR,
                  }}
                  inputContainerStyle={leadStyles.inputContainerStyle}
                />
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
      <DateTimePickerModal
        isVisible={openFromDatePicker}
        mode="date"
        onConfirm={res => {
          setOpenFromDatePicker(false);
          setFromDate(res);
        }}
        onCancel={() => {
          setOpenFromDatePicker(false);
        }}
        is24Hour={true}
        timePickerModeAndroid="clock"
      />
      <DateTimePickerModal
        isVisible={openToDatePicker}
        mode="date"
        onConfirm={res => {
          setOpenToDatePicker(false);
          setToDate(res);
        }}
        onCancel={() => {
          setOpenToDatePicker(false);
        }}
        is24Hour={true}
        timePickerModeAndroid="clock"
      />
      <YearSelectDialog
        visible={yearDialog}
        toggle={toggleYearDialog}
        data={dataArray}
        setValue={setValue}
        setSelectedValue={setSelectedYear}
      />
    </BaseView>
  );
};

const styles = StyleSheet.create({
  card: {
    ...appStyles.center,
    ...appStyles.shadow,
    flex: 1,
    backgroundColor: WHITE,
    paddingVertical: 4,
    borderRadius: 10,
    margin: 8,
  },
});

export default MyCrmScreen;
