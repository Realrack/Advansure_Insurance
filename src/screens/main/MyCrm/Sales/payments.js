/* eslint-disable react-hooks/exhaustive-deps */
import {Modal, ScrollView} from 'react-native';
import React, {useEffect, useRef, useState} from 'react';
import BaseView from '../../../../components/baseView';
import {
  BACKGROUNDCOLOR,
  ERROR_COLOR,
  GRAY_COLOR,
  PRIMARY,
  PRIMARY_MEDIUM,
  SECONDARY,
  SUCCESS_COLOR,
  THEME_COLOR,
  WARNING_COLOR,
  WHITE,
  appStyles,
} from '../../../../theme';
import {useRoute} from '@react-navigation/native';
import {TouchableOpacity} from 'react-native';
import {leadStyles} from '../Leads/myLeads';
import {Badge, Icon, ListItem, SearchBar} from '@rneui/themed';
import {View} from 'react-native';
import {CardItem} from '../../../../components/cardItem';
import {projectStyles} from '../Projects/projects';
import BackButton from '../../../../components/backButton';
import {ROUTES} from '../../../../navigation/routes';
import {useCrmStore} from '../../../../store/useCrmStore';
import Loader from '../../../../components/loader';
import {STATUS} from '../../../../constants';
import {STORAGE_KEYS, getData} from '../../../../service/local_storage';
import Text from '../../../../components/customText';
import {RenderEmptyData} from '../../../../components/renderEmptyData';
import CustomInput from '../../../../components/customInput';
import {Controller, useForm} from 'react-hook-form';
import dayjs from 'dayjs';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import {StaffSelectDialog} from '../../../../components/staffSelectDialog';
import CustomButton from '../../../../components/customButton';
import {StyleSheet} from 'react-native';
import {useMutation} from '@tanstack/react-query';
import {apis} from '../../../../service/api';
import {showErrorToast, showSuccessToast} from '../../../../utils/ToastManager';
import {useAppStore} from '../../../../store/useAppStore';

const PaymentCard = ({paymentData, onChangePay}) => {
  return (
    <>
      <ListItem.Swipeable containerStyle={projectStyles.swipeContainerStyle}>
        <View style={{flex: 1}}>
          <TouchableOpacity
            onPress={() => onChangePay(paymentData)}
            style={{
              alignSelf: 'flex-end',
              backgroundColor: SUCCESS_COLOR,
              padding: 4,
              borderRadius: 6,
            }}>
            <Text ff={PRIMARY_MEDIUM} fs={15} color={WHITE}>
              Change Amount
            </Text>
          </TouchableOpacity>
          {paymentData?.PAYMENT_DATE && (
            <CardItem
              placeholder={'Date'}
              value={paymentData?.PAYMENT_DATE}
              placeholderColor={GRAY_COLOR}
              valueColor={THEME_COLOR}
            />
          )}
          {paymentData?.CUSTOMER_NAME && (
            <CardItem
              placeholder={'Customer Name'}
              value={paymentData?.CUSTOMER_NAME}
              placeholderColor={GRAY_COLOR}
              valueColor={THEME_COLOR}
            />
          )}
          {paymentData?.PAYMENT_MODE && (
            <CardItem
              placeholder={'Payment Mode'}
              value={paymentData?.PAYMENT_MODE}
              placeholderColor={GRAY_COLOR}
              valueColor={THEME_COLOR}
            />
          )}
          {paymentData?.PAYMENT_AMOUNT && (
            <CardItem
              placeholder={'Amount'}
              value={`₹${paymentData?.PAYMENT_AMOUNT}`}
              placeholderColor={GRAY_COLOR}
              valueColor={THEME_COLOR}
            />
          )}
          {paymentData?.TRANSACTION_ID && (
            <CardItem
              placeholder={'TXN ID'}
              value={paymentData?.TRANSACTION_ID}
              placeholderColor={GRAY_COLOR}
              valueColor={THEME_COLOR}
            />
          )}
          {paymentData?.PAYMENT_NOTE && (
            <CardItem
              placeholder={'Notes'}
              value={paymentData?.PAYMENT_NOTE}
              placeholderColor={GRAY_COLOR}
              valueColor={THEME_COLOR}
            />
          )}
        </View>
      </ListItem.Swipeable>
      <View style={{height: 20}} />
    </>
  );
};
const PaymentsScreen = () => {
  const vendorId = useAppStore(s => s.vendorId);
  const [FilterData] = useState({
    source: null,
    staffToAssign: null,
    fromDate: null,
    toDate: null,
    changedAmount: null,
  });
  const {control, setValue, getValues} = useForm({
    defaultValues: FilterData,
  });
  const [searchStrings, setSearchStrings] = useState(null);
  const [focused, setFocused] = useState(false);
  const route = useRoute();
  const [modalVisible, setModalVisible] = useState(false);
  const [changeModal, setChangeModal] = useState(false);
  const [selectedPayId, setSelectedPayId] = useState(null);
  const [selectedFilterCount, setSelectedFilterCount] = useState(0);
  const [openFromDatePicker, setOpenFromDatePicker] = useState(false);
  const [openToDatePicker, setOpenToDatePicker] = useState(false);
  const currentRouteName = route.name;
  const [done, setDone] = useState(false);
  const [loginData, setLoginData] = useState(null);
  const deleteRowStatus = useCrmStore(s => s.deleteRowStatus);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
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
  const [selectedStaff, setSelectedStaff] = useState([]);
  const [staffDialog, setStaffDialog] = useState(false);
  const toggleStaffDialog = () => setStaffDialog(!staffDialog);
  const getAllPayments = useCrmStore(s => s.getAllPayments);
  const allPaymentsStatus = useCrmStore(s => s.allPaymentsStatus);
  const allPaymentsData = useCrmStore(s => s.allPaymentsData);
  const getStaffList = useCrmStore(s => s.getStaffList);
  const staffListData = useCrmStore(s => s.staffListData);
  const editPaymentStatus = useCrmStore(s => s.editPaymentStatus);
  useEffect(() => {
    if (loginData) {
      getStaffList({
        VENDOR_ID: loginData?.company_id,
        STAFF_ID: loginData?.employer_id,
      });
    }
  }, [loginData]);
  useEffect(() => {
    const data = getValues();
    if (loginData) {
      getAllPayments({
        VENDOR_ID: loginData?.company_id,
        search: {value: searchStrings},
        start: (currentPage - 1) * 10,
        filter_staff:
          loginData?.employer_position_id === 'admin'
            ? data?.staffToAssign?.ID
            : loginData?.employer_id,
        STAFF_ID:
          loginData?.employer_position_id === 'admin'
            ? null
            : loginData?.employer_id,
        filter_startdate:
          data?.fromDate && dayjs(data?.fromDate).format('YYYY-MM-DD'),
        filter_enddate:
          data?.toDate && dayjs(data?.toDate).format('YYYY-MM-DD'),
      }).then(res => {
        setTotalPages(
          res?.data?.recordsFiltered === 0
            ? 1
            : Math.ceil(res?.data?.recordsFiltered / 10),
        );
      });
      const filters = [data?.staffToAssign, data?.fromDate, data?.toDate];

      const selectedCount = filters.reduce(
        (count, filter) => (filter ? count + 1 : count),
        0,
      );

      setSelectedFilterCount(selectedCount);
    }
  }, [loginData, done, deleteRowStatus, currentPage, editPaymentStatus]);
  const {mutate: changePaymentAmount, isPending: changingAmount} = useMutation({
    mutationFn: async payload => {
      const res = await apis.updatePaymentAmount(payload);
      return res.data;
    },
    onSuccess: data => {
      if (data?.type === 'success') {
        showSuccessToast(data?.message);
        setChangeModal(false);
        setValue('changedAmount', null);
        setDone(!done);
      } else {
        showErrorToast(data?.message);
      }
    },
  });

  const onChangeAmount = () => {
    if (selectedPayId) {
      const payload = {
        VENDOR_ID: vendorId,
        PAYMENT_ID: selectedPayId?.ID,
        AMOUNT: getValues('changedAmount'),
      };
      if (parseInt(getValues('changedAmount')) === 0) {
        showErrorToast('Amount should no be zero');
      } else {
        changePaymentAmount(payload);
      }
    }
  };
  return (
    <BaseView>
      <Loader loading={allPaymentsStatus === STATUS.FETCHING} />
      {currentRouteName === ROUTES.PAYMENTS_SCREEN_HOME && (
        <BackButton
          title={'Payments'}
          titleColor={THEME_COLOR}
          iconColor={THEME_COLOR}
        />
      )}
      <ScrollView stickyHeaderIndices={[0]} ref={scrollViewRef}>
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 0,
            backgroundColor: BACKGROUNDCOLOR,
          }}>
          <View
            style={[
              leadStyles.searchBarContainer,
              {
                borderColor: focused ? THEME_COLOR : 'transparent',
                borderWidth: focused ? 1 : 0,
              },
            ]}>
            <SearchBar
              containerStyle={leadStyles.adminSearchBarStyles}
              style={leadStyles.searchBarStyle}
              inputContainerStyle={leadStyles.searchBarInputContainerStyle}
              value={searchStrings}
              onChangeText={txt => setSearchStrings(txt)}
              leftIconContainerStyle={leadStyles.leftContainerStyle}
              placeholder="Search Payment"
              onFocus={() => setFocused(true)}
              onEndEditing={() => {
                setFocused(false);
                setDone(!done);
              }}
              onClear={() => {
                setDone(!done);
              }}
              returnKeyType="search"
            />

            <TouchableOpacity
              style={leadStyles.filterBtn}
              onPress={() => setModalVisible(true)}>
              <Icon
                size={30}
                name="filter-circle-outline"
                color={SECONDARY}
                type="ionicon"
              />

              <Badge
                value={selectedFilterCount.toString()} // Display the count as a string
                containerStyle={{
                  position: 'absolute',
                  top: 4,
                  right: 10,
                }}
                badgeStyle={{backgroundColor: ERROR_COLOR}}
              />
            </TouchableOpacity>
          </View>
        </View>

        <RenderEmptyData
          myData={allPaymentsData}
          textColor={THEME_COLOR}
          text={'No Payments Found'}
        />

        <View style={{paddingHorizontal: 12}}>
          {allPaymentsData?.map(item => (
            <PaymentCard
              key={item?.ID}
              paymentData={item}
              loginData={loginData}
              onChangePay={id => {
                setChangeModal(true);
                setSelectedPayId(id);
              }}
            />
          ))}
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
                    setValue('source', null);
                    setValue('staffToAssign', null);
                    setValue('status', null);
                    setValue('fromDate', null);
                    setValue('toDate', null);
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
            <View style={{marginTop: 16}}>
              {loginData?.employer_position_id === 'admin' && (
                <Controller
                  control={control}
                  rules={{
                    required: true,
                  }}
                  render={({field: {onChange, onBlur, value}}) => (
                    <TouchableOpacity
                      style={{marginHorizontal: 12}}
                      onPress={() => {
                        setStaffDialog(true);
                      }}>
                      <CustomInput
                        onBlur={onBlur}
                        onChangeText={onChange}
                        value={value?.NAME}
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
              )}

              <View
                style={{
                  ...appStyles.rowSpread,
                  paddingHorizontal: 12,
                }}>
                <Controller
                  control={control}
                  rules={{
                    required: true,
                  }}
                  render={({field: {onChange, onBlur, value}}) => (
                    <TouchableOpacity
                      style={leadStyles.containerStyle}
                      onPress={() => {
                        setOpenFromDatePicker(true);
                      }}>
                      <CustomInput
                        onBlur={onBlur}
                        onChangeText={onChange}
                        value={value && dayjs(value).format('YYYY-MM-DD')}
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
                  )}
                  name="fromDate"
                  defaultValue=""
                />
                <Controller
                  control={control}
                  rules={{
                    required: true,
                  }}
                  render={({field: {onChange, onBlur, value}}) => (
                    <TouchableOpacity
                      style={leadStyles.containerStyle}
                      onPress={() => {
                        setOpenToDatePicker(true);
                      }}>
                      <CustomInput
                        onChangeText={onChange}
                        onBlur={onBlur}
                        value={value && dayjs(value).format('YYYY-MM-DD')}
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
                  )}
                  name="toDate"
                  defaultValue=""
                />
              </View>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      <Modal
        animationType="slide"
        transparent={true}
        visible={changeModal}
        onRequestClose={() => setChangeModal(false)}>
        <TouchableOpacity
          style={[
            leadStyles.modalContainer,
            {flex: 1, justifyContent: 'center'},
          ]}
          onPress={() => setChangeModal(false)}>
          <TouchableOpacity
            style={[leadStyles.modal, {flex: 0, paddingHorizontal: 20}]}
            activeOpacity={1}>
            <Text style={appStyles.title} mt={16} mb={16}>
              Change Payment Amount
            </Text>

            <Controller
              control={control}
              rules={{
                required: true,
              }}
              render={({field: {onChange, onBlur, value}}) => (
                <CustomInput
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  placeholder="Amount"
                  label="Amount"
                  labelStyle={styles.labelStyle}
                  inputContainerStyle={styles.inputContainerStyle}
                  keyboardType="numeric"
                />
              )}
              name="changedAmount"
              defaultValue=""
            />

            <CustomButton
              title={'Submit'}
              containerStyle={{alignSelf: 'center', marginBottom: 20}}
              buttonStyle={{backgroundColor: THEME_COLOR}}
              onPress={onChangeAmount}
              loading={changingAmount}
            />
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      <DateTimePickerModal
        isVisible={openFromDatePicker}
        mode="date"
        onConfirm={res => {
          setOpenFromDatePicker(false);
          setValue('fromDate', res);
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
          setValue('toDate', res);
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
      />
    </BaseView>
  );
};

const styles = StyleSheet.create({
  inputContainerStyle: {
    borderWidth: 1,
  },
  labelStyle: {
    color: THEME_COLOR,
  },
  containerStyle: {
    flex: 1,
  },
  checkContainerStyle: {
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
export default PaymentsScreen;
