/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-native/no-inline-styles */
import {Modal, ScrollView, TouchableOpacity} from 'react-native';
import React, {useEffect, useRef, useState} from 'react';
import BaseView from '../../../../components/baseView';
import {View} from 'react-native';
import {Badge, Icon, SearchBar} from '@rneui/themed';
import {StyleSheet} from 'react-native';
import {
  BACKGROUNDCOLOR,
  GRAY_COLOR,
  THEME_COLOR,
  SUCCESS_COLOR,
  WARNING_COLOR,
  WHITE,
  WINDOW_WIDTH,
  appStyles,
  SECONDARY,
  PRIMARY,
  ERROR_COLOR,
} from '../../../../theme';
import Text from '../../../../components/customText';
import {Controller, useForm} from 'react-hook-form';
import CustomInput from '../../../../components/customInput';
import {StaffSelectDialog} from '../../../../components/staffSelectDialog';
import dayjs from 'dayjs';
import {useNavigation} from '@react-navigation/native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import {ROUTES} from '../../../../navigation/routes';
import BackButton from '../../../../components/backButton';
import CustomButton from '../../../../components/customButton';
import {useCrmStore} from '../../../../store/useCrmStore';
import {STORAGE_KEYS, getData} from '../../../../service/local_storage';
import {STATUS} from '../../../../constants';
import Loader from '../../../../components/loader';
import {CustomerCard} from '../../../../components/customerCard';
import {RenderEmptyData} from '../../../../components/renderEmptyData';
import {RefreshControl} from 'react-native';
import {useAppStore} from '../../../../store/useAppStore';
import Searchbar from '../../../../components/searchbarComponent';

const MyCustomersScreen = () => {
  const navigation = useNavigation();
  const userId = useAppStore(s => s.userId);
  const isTeamLeader = useAppStore(s => s.isTeamLeader);
  const [searchStrings, setSearchStrings] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [fromDate, setFromDate] = useState(null);
  const [openFromDatePicker, setOpenFromDatePicker] = useState(false);
  const [focused, setFocused] = useState(false);
  const [toDate, setToDate] = useState(null);
  const [openToDatePicker, setOpenToDatePicker] = useState(false);
  const [LeadData] = useState({
    staffToAssign: null,
  });
  const {control, setValue, getValues} = useForm({
    defaultValues: LeadData,
  });
  const [selectedStaff, setSelectedStaff] = useState([]);
  const [staffDialog, setStaffDialog] = useState(false);
  const toggleStaffDialog = () => setStaffDialog(!staffDialog);
  const getAllCustomers = useCrmStore(s => s.getAllCustomers);
  const allCustomerData = useCrmStore(s => s.allCustomerData);
  const getAllCustomerStatus = useCrmStore(s => s.getAllCustomerStatus);
  const getStaffList = useCrmStore(s => s.getStaffList);
  const staffListData = useCrmStore(s => s.staffListData);
  const staffListStatus = useCrmStore(s => s.staffListStatus);
  const patchCustomerStatus = useCrmStore(s => s.patchCustomerStatus);
  const deleteRowStatus = useCrmStore(s => s.deleteRowStatus);
  const addCustomerStatus = useCrmStore(s => s.addCustomerStatus);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedFilterCount, setSelectedFilterCount] = useState(0);

  const pageLoading = getAllCustomerStatus === STATUS.FETCHING;
  const [done, setDone] = useState(false);
  const [loginData, setLoginData] = useState(null);
  const scrollViewRef = useRef();

  const handlePageChange = newPage => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      scrollViewRef.current.scrollTo({x: 0, y: 0, animated: true});
    }
  };
  const handleFirstPage = () => {
    handlePageChange(1);
  };
  const handleLastPage = () => {
    handlePageChange(totalPages);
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

  useEffect(() => {
    handlePageChange(1);
  }, [done]);
  useEffect(() => {
    const data = getValues();
    if (loginData) {
      const params = {
        VENDOR_ID: loginData?.company_id,
        STAFF_ID: userId,
        filterstaff: data?.staffToAssign?.ID,
        filter_date_start: fromDate,
        filter_date_end: toDate,
        start: (currentPage - 1) * 10,
        search: searchStrings,
      };
      getAllCustomers(params).then(res => {
        setTotalPages(
          res?.data?.recordsFiltered === 0
            ? 1
            : Math.ceil(res?.data?.recordsFiltered / 10),
        );
      });
      const filters = [data?.staffToAssign, fromDate, toDate];

      // Step 3: Use reduce on the array to count selected filters
      const selectedCount = filters.reduce(
        (count, filter) => (filter ? count + 1 : count),
        0,
      );

      setSelectedFilterCount(selectedCount);
    }
  }, [
    done,
    loginData,
    deleteRowStatus,
    patchCustomerStatus,
    addCustomerStatus,
    currentPage,
  ]),
    useEffect(() => {
      if (loginData) {
        getStaffList({
          VENDOR_ID: loginData?.company_id,
          STAFF_ID: userId,
        });
      }
    }, [loginData]);

  return (
    <BaseView>
      <Loader loading={pageLoading} />
      <BackButton
        title={'Customer'}
        titleColor={THEME_COLOR}
        iconColor={THEME_COLOR}
      />

      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={false} // Set this to true to show the loading indicator
            onRefresh={() => setDone(!done)}
          />
        }
        ref={scrollViewRef}
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[1]} // Make the first child (search bar) sticky
      >
        <CustomButton
          title={'Add Customer'}
          buttonStyle={{backgroundColor: THEME_COLOR}}
          containerStyle={{marginHorizontal: 30}}
          onPress={() =>
            navigation.navigate(ROUTES.ADD_CUSTOMER_SCREEN, {
              staffListData,
              loginData,
            })
          }
        />
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 0,
            backgroundColor: BACKGROUNDCOLOR,
          }}>
          <Searchbar
            value={searchStrings}
            badgeValue={selectedFilterCount}
            onChangeText={txt => setSearchStrings(txt)}
            isAlsoFilter
            onClickFiter={() => setModalVisible(true)}
            Placeholder="Search Customers"
            onEndEditing={() => {
              setFocused(false);
              setDone(!done);
            }}
            onClear={() => {
              setDone(!done);
            }}
          />
        </View>
        <View>
          <View style={{padding: 12}}>
            <RenderEmptyData textColor={THEME_COLOR} myData={allCustomerData} />
            {allCustomerData?.map(item => (
              <CustomerCard
                key={item?.ID}
                customerData={item}
                loginData={loginData}
                staffListData={staffListData}
                isAdmin={
                  loginData?.employer_position_id === 'admin' ? true : false
                }
              />
            ))}
          </View>
        </View>
      </ScrollView>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          margin: 10,
          alignItems: 'center',
        }}>
        <TouchableOpacity
          onPress={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          style={{marginRight: 10}}>
          <Icon
            name="chevron-back"
            type="ionicon"
            color={currentPage === 1 ? '#999' : PRIMARY}
            size={30}
          />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleFirstPage}
          disabled={currentPage === 1}
          style={{marginRight: 10}}>
          <Text style={{color: currentPage === 1 ? '#999' : PRIMARY}}>
            First
          </Text>
        </TouchableOpacity>
        <Text
          color={THEME_COLOR}>{`Page ${currentPage} of ${totalPages}`}</Text>

        <TouchableOpacity
          onPress={handleLastPage}
          disabled={currentPage === totalPages}
          style={{marginLeft: 10}}>
          <Text style={{color: currentPage === totalPages ? '#999' : PRIMARY}}>
            Last
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          style={{marginLeft: 10}}>
          <Icon
            name="chevron-forward"
            type="ionicon"
            color={currentPage === totalPages ? '#999' : PRIMARY}
            size={30}
          />
        </TouchableOpacity>
      </View>
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}>
        <TouchableOpacity
          style={leadStyles.modalContainer}
          onPress={() => setModalVisible(false)}>
          <TouchableOpacity style={leadStyles.modal} activeOpacity={1}>
            <View
              style={{
                ...appStyles.rowSpread,
                backgroundColor: BACKGROUNDCOLOR,
                padding: 12,
              }}>
              <Text style={appStyles.title}>Filters</Text>
              <View style={appStyles.rowSpread}>
                <TouchableOpacity
                  onPress={() => {
                    setValue('staffToAssign', null);
                    setFromDate(null);
                    setToDate(null);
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
                  <Text
                    style={{...appStyles.subTitle, color: SUCCESS_COLOR}}
                    ml={10}>
                    Apply Filter
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {isTeamLeader ? (
              <View
                style={{
                  ...appStyles.row,
                  paddingHorizontal: 12,
                  marginTop: 20,
                }}>
                <Controller
                  control={control}
                  rules={{
                    required: true,
                  }}
                  render={({field: {onChange, onBlur, value}}) => (
                    <TouchableOpacity
                      style={leadStyles.containerStyle}
                      onPress={() => setStaffDialog(true)}>
                      <CustomInput
                        onBlur={onBlur}
                        onChangeText={onChange}
                        value={value?.FIRST_NAME + value?.LAST_NAME}
                        placeholder="Staff"
                        editable={false}
                        rightIcon={{
                          type: 'ant-design',
                          name: 'down',
                          size: 18,
                        }}
                        inputContainerStyle={leadStyles.inputContainerStyle}
                      />
                    </TouchableOpacity>
                  )}
                  name="staffToAssign"
                  defaultValue=""
                />
              </View>
            ) : null}

            <View
              style={{
                ...appStyles.rowSpread,
                paddingHorizontal: 12,
                marginTop: isTeamLeader ? 0 : 20,
              }}>
              <TouchableOpacity
                style={leadStyles.containerStyle}
                onPress={() => {
                  setOpenFromDatePicker(true);
                }}>
                <CustomInput
                  value={fromDate && dayjs(fromDate).format('YYYY-MM-DD')}
                  editable={false}
                  inputContainerStyle={leadStyles.inputContainerStyle}
                  containerStyle={{zIndex: 1}}
                  placeholder="From Date"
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
                  containerStyle={{zIndex: 1}}
                  editable={false}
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
      <StaffSelectDialog
        visible={staffDialog}
        toggle={toggleStaffDialog}
        data={staffListData?.staffs}
        setValue={setValue}
        setSelectedValue={setSelectedStaff}
        loading={staffListStatus === STATUS.FETCHING}
      />
    </BaseView>
  );
};
export const leadStyles = StyleSheet.create({
  dialer: {
    ...appStyles.shadow,
    ...appStyles.rowSpread,
    margin: 16,
    backgroundColor: WHITE,
    // padding: 8,
    borderRadius: 10,
    flex: 1,
  },
  searchBarContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    margin: 16,
    borderRadius: 30,
  },
  searchBarContainerStyle: {
    padding: 0,
    backgroundColor: 'white',
    borderTopLeftRadius: 30,
    borderBottomLeftRadius: 30,
    borderColor: 'transparent',
    marginTop: 0,
    width: '80%',
  },
  searchBarStyle: {
    borderRadius: 20,
    padding: 0,
    borderColor: WHITE,
    color: THEME_COLOR,
    fontSize: 15,
  },
  labelText: {
    color: THEME_COLOR,
    marginLeft: 13,
    marginVertical: 4,
    fontSize: 14,
  },

  inputContainerStyle: {
    borderWidth: 1,
  },
  containerStyle: {
    flex: 1,
  },
  searchBarInputContainerStyle: {
    backgroundColor: 'white',
    borderRadius: 30,
    borderColor: WHITE,
    padding: 0,
  },
  leftContainerStyle: {
    width: 30,
    height: 30,
  },
  filterBtn: {
    ...appStyles.center,
    backgroundColor: WHITE,
    width: '20%',
    borderTopRightRadius: 30,
    borderBottomRightRadius: 30,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modal: {
    backgroundColor: WHITE,
    width: WINDOW_WIDTH,
    flex: 0.7,
  },
});

export default MyCustomersScreen;
