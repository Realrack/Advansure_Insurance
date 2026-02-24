/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react/no-unstable-nested-components */
import {Linking, PermissionsAndroid, ScrollView} from 'react-native';
import React, {useEffect, useRef, useState} from 'react';
import BaseView from '../../../../components/baseView';
import {
  BACKGROUNDCOLOR,
  ERROR_COLOR,
  GRAY_COLOR,
  PRIMARY,
  PRIMARY_BOLD,
  PRIMARY_SEMIBOLD,
  SECONDARY,
  SUCCESS_COLOR,
  THEME_COLOR,
  WARNING_COLOR,
  WHITE,
  appStyles,
} from '../../../../theme';
import Text from '../../../../components/customText';
import CustomButton from '../../../../components/customButton';
import {useNavigation, useRoute} from '@react-navigation/native';
import {ROUTES} from '../../../../navigation/routes';
import {TouchableOpacity} from 'react-native';
import {leadStyles} from '../Leads/myLeads';
import CustomInput from '../../../../components/customInput';
import {Controller, useForm} from 'react-hook-form';
import {Badge, CheckBox, Icon, ListItem, SearchBar} from '@rneui/themed';
import {Modal} from 'react-native';
import {View} from 'react-native';
import dayjs from 'dayjs';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import {
  PaymentModeSelectDialog,
  StaffSelectDialog,
  StatusSelectDialog2,
} from '../../../../components/staffSelectDialog';
import {CardItem} from '../../../../components/cardItem';
import {projectStyles} from '../Projects/projects';
import BackButton from '../../../../components/backButton';
import {ICON_ORIGIN, STATUS} from '../../../../constants';
import {StyleSheet} from 'react-native';
import {useCrmStore} from '../../../../store/useCrmStore';
import {showSuccessToast} from '../../../../utils/ToastManager';
import SendIntentAndroid from 'react-native-send-intent';
import {STORAGE_KEYS, getData} from '../../../../service/local_storage';
import Loader from '../../../../components/loader';
import {RenderEmptyData} from '../../../../components/renderEmptyData';
import {requestStoragePermission} from '../../../../utils/downloadPermission';
import ReactNativeBlobUtil from 'react-native-blob-util';
import {filter} from 'lodash';
import {useAppStore} from '../../../../store/useAppStore';

export const InvoiceCard = ({
  invoiceData,
  loginData,
  isAdmin,
  staffListData,
  from,
  fallback,
  cancel,
}) => {
  const navigation = useNavigation();

  const onDwnld = filePath => {
    SendIntentAndroid.openFileChooser({
      fileUrl: `${filePath}`,
      type: 'application/pdf',
      action: SendIntentAndroid.ACTION_VIEW,
    });
  };

  const downloadPDF = (myDate, pdfData) => {
    let date = new Date();
    let ext = '.pdf';
    const {config, fs} = ReactNativeBlobUtil;
    let DownloadDir = fs.dirs.DownloadDir;
    const filePath =
      DownloadDir +
      '/TDICRMInvoice' +
      dayjs(myDate).format('DD-MM-YY') +
      Math.floor(date.getTime() + date.getSeconds() / 2) +
      ext;
    let options = {
      fileCache: true,
      addAndroidDownloads: {
        useDownloadManager: true,
        title: 'Invoice Pdf',
        mime: 'application/pdf',
        mediaScannable: true,
        overwrite: true,
        path: filePath,
        description: 'PDF File Downloaded Successfully',
        notification: true,
      },
    };

    config(options)
      .fetch('GET', pdfData)
      .then(async res => {
        await ReactNativeBlobUtil.MediaCollection.copyToMediaStore(
          {
            name: 'Invoice Pdf',
            parentFolder: 'TDI CRM Software',
            mimeType: 'application/pdf',
          },
          'Download',
          res.path(),
        );
        onDwnld(res?.data);
        showSuccessToast('PDF File Downloaded Successfully');
      });
  };

  const checkPermission = async (myDate, pdfData) => {
    const hasPermissions = await requestStoragePermission();
    if (hasPermissions) {
      downloadPDF(myDate, pdfData);
    }
  };

  const totalAmount = parseFloat(invoiceData?.AMOUNT?.replace('Rs. ', ''));
  const totalPaid = parseFloat(invoiceData?.TOTAL_PAID ?? '0');

  // Calculate due amount
  const dueAmount = totalAmount - totalPaid;

  const visitorName = filter(
    staffListData?.staffs,
    d => d.ID === invoiceData?.VISITED_BY,
  );

  const staffName = filter(
    staffListData?.staffs,
    d => d.ID === invoiceData?.STAFF_ID,
  );

  return (
    <>
      <ListItem.Swipeable
        leftContent={reset => (
          <TouchableOpacity
            onPress={() => {
              navigation.navigate(ROUTES.EDIT_INVOICE_SCREEN, {
                from,
                isAdmin,
                customerData: invoiceData,
                staffListData,
                loginData,
              });
              reset();
            }}
            style={projectStyles.buttonStyle}>
            <Icon
              name="edit"
              color="#fdb93c"
              type="feather"
              reverse={true}
              reverseColor="#fff"
            />
          </TouchableOpacity>
        )}
        containerStyle={projectStyles.swipeContainerStyle}>
        <View style={{flex: 1}}>
          {invoiceData?.STATUS_LIST[0]?.title === 'PENDING' && (
            <TouchableOpacity
              onPress={() => {
                cancel(invoiceData?.ID);
              }}
              style={{
                position: 'absolute',
                alignSelf: 'flex-end',
                zIndex: 1,
                padding: 4,
              }}>
              <Text fs={16} color={WARNING_COLOR} ff={PRIMARY_BOLD}>
                Cancel
              </Text>
            </TouchableOpacity>
          )}

          <CardItem
            placeholder={'Invoice Number'}
            value={invoiceData?.INVOICE_ID}
            placeholderColor={GRAY_COLOR}
            valueColor={THEME_COLOR}
          />
          {staffName?.length > 0 ? (
            <CardItem
              placeholder={'Assigned to'}
              value={staffName[0]?.NAME}
              placeholderColor={GRAY_COLOR}
              valueColor={THEME_COLOR}
            />
          ) : null}
          {visitorName?.length > 0 ? (
            <CardItem
              placeholder={'Visited By'}
              value={visitorName[0]?.NAME}
              placeholderColor={GRAY_COLOR}
              valueColor={THEME_COLOR}
            />
          ) : null}

          <CardItem
            placeholder={'Invoice date'}
            value={invoiceData?.INVOICE_DATE}
            placeholderColor={GRAY_COLOR}
            valueColor={THEME_COLOR}
          />
          <CardItem
            placeholder={'Due date'}
            value={invoiceData?.DUE_DATE}
            placeholderColor={GRAY_COLOR}
            valueColor={THEME_COLOR}
          />
          <CardItem
            placeholder={'Customer'}
            value={invoiceData?.CUSTOMER_NAME}
            placeholderColor={GRAY_COLOR}
            valueColor={THEME_COLOR}
          />
          <CardItem
            placeholder={'Amount'}
            value={invoiceData?.AMOUNT}
            placeholderColor={GRAY_COLOR}
            valueColor={THEME_COLOR}
          />
          <CardItem
            placeholder={'Due Amount'}
            value={
              invoiceData?.STATUS_LIST[0]?.title === 'PAID'
                ? 'Rs. 0'
                : `Rs. ${dueAmount}`
            }
            placeholderColor={GRAY_COLOR}
            valueColor={THEME_COLOR}
          />
          {invoiceData?.TAX_AMT !== 'Rs. 0.00' && (
            <CardItem
              placeholder={'Tax'}
              value={invoiceData?.TAX_AMT}
              placeholderColor={GRAY_COLOR}
              valueColor={THEME_COLOR}
            />
          )}
          <View
            style={{height: 1, backgroundColor: GRAY_COLOR, marginVertical: 8}}
          />
          <View style={appStyles.rowSpread}>
            <View style={appStyles.row}>
              <Text
                color={
                  invoiceData?.STATUS_LIST[0]?.title === 'PAID'
                    ? SUCCESS_COLOR
                    : invoiceData?.STATUS_LIST[0]?.title === 'PENDING'
                    ? WARNING_COLOR
                    : invoiceData?.STATUS_LIST[0]?.title === 'CANCELLED'
                    ? ERROR_COLOR
                    : THEME_COLOR
                }
                ff={PRIMARY_BOLD}
                mr={15}
                style={{
                  borderWidth: 1,
                  padding: 4,
                  borderColor: GRAY_COLOR,
                  borderRadius: 5,
                }}>
                {invoiceData?.STATUS_LIST[0]?.title}
              </Text>
              {invoiceData?.STATUS_LIST[0]?.title !== 'CANCELLED' && (
                <TouchableOpacity
                  onPress={() => fallback(invoiceData)}
                  disabled={
                    invoiceData?.STATUS_LIST[0]?.title === 'PAID' ||
                    invoiceData?.STATUS_LIST[0]?.title === 'CANCELLED'
                  }
                  style={{
                    ...appStyles.row,
                    padding: 4,
                    borderRadius: 5,
                    backgroundColor: SECONDARY,
                  }}>
                  <Icon
                    name={
                      invoiceData?.STATUS_LIST[0]?.title === 'PAID'
                        ? 'check'
                        : 'add'
                    }
                    color={WHITE}
                  />
                  <Text color={WHITE} ff={PRIMARY_BOLD}>
                    Payment
                  </Text>
                </TouchableOpacity>
              )}
            </View>
            <View style={appStyles.row}>
              <TouchableOpacity
                style={{marginRight: 10}}
                onPress={() =>
                  navigation.navigate(ROUTES.PDF_SCREEN, {
                    pdfURL: invoiceData?.invoice_download,
                    from: 'INVOICE',
                  })
                }>
                <Icon
                  name="eye"
                  type="ionicon"
                  size={25}
                  color={THEME_COLOR}
                  containerStyle={{marginRight: 10}}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={{marginRight: 10}}
                onPress={() => {
                  Linking.openURL(
                    `whatsapp://send?text=${
                      invoiceData?.invoice_download
                    }&phone=91${
                      invoiceData?.CUSTOMER_MOBILE?.match(/\d{10}$/)[0]
                    }`,
                  );
                }}>
                <Icon
                  name="share"
                  type={ICON_ORIGIN.ENTYPO}
                  size={25}
                  color={THEME_COLOR}
                  containerStyle={{marginRight: 10}}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={{marginRight: 10}}
                onPress={() => {
                  checkPermission(
                    invoiceData?.INVOICE_DATE,
                    invoiceData?.invoice_download,
                  );
                }}>
                <Icon
                  name="download"
                  type={ICON_ORIGIN.FONT_AWESOME}
                  size={25}
                  color={THEME_COLOR}
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ListItem.Swipeable>
      <View style={{height: 20}} />
    </>
  );
};

const InvoicesScreen = () => {
  const navigation = useNavigation();
  const isTeamLeader = useAppStore(s => s.isTeamLeader);
  const userId = useAppStore(s => s.userId);
  const [modalVisible, setModalVisible] = useState(false);
  const [formModalVisible, setFormModalVisible] = useState(false);
  const [cancelModalVisible, setCancelModalVisible] = useState(false);
  const [done, setDone] = useState(false);
  const [searchStrings, setSearchStrings] = useState(null);
  const [focused, setFocused] = useState(false);
  const [openFromDatePicker, setOpenFromDatePicker] = useState(false);
  const [openToDatePicker, setOpenToDatePicker] = useState(false);
  const [openPaymentPicker, setOpenPaymentPicker] = useState(false);
  const [FilterData] = useState({
    staffToAssign: null,
    status: null,
    fromDate: null,
    toDate: null,
    receivedAmount: null,
    transactionId: null,
    paymentDate: new Date(),
    leaveNote: null,
    paymentMode: null,
    cancelRemark: null,
    tdsAmount: 0,
    tdsPercentage: '10',
  });
  const {control, setValue, getValues} = useForm({
    defaultValues: FilterData,
  });

  const [selectedStatus, setSelectedStatus] = useState([]);
  const [statusDialog, setStatusDialog] = useState(false);
  const toggleStatusDialog = () => setStatusDialog(!statusDialog);

  const [selectedStaff, setSelectedStaff] = useState([]);
  const [staffDialog, setStaffDialog] = useState(false);
  const toggleStaffDialog = () => setStaffDialog(!staffDialog);
  const route = useRoute();
  const currentRouteName = route.name;

  const getAllInvoices = useCrmStore(s => s.getAllInvoices);
  const allInvoiceStatus = useCrmStore(s => s.allInvoiceStatus);
  const allInvoiceData = useCrmStore(s => s.allInvoiceData);

  const getStaffList = useCrmStore(s => s.getStaffList);
  const staffListData = useCrmStore(s => s.staffListData);
  const staffListStatus = useCrmStore(s => s.staffListStatus);

  const getAllPaymentOptions = useCrmStore(s => s.getAllPaymentOptions);
  const paymentOptionsStatus = useCrmStore(s => s.paymentOptionsStatus);
  const allPaymentOptions = useCrmStore(s => s.allPaymentOptions);

  const deleteRowStatus = useCrmStore(s => s.deleteRowStatus);
  const addInvoiceStatus = useCrmStore(s => s.addInvoiceStatus);
  const editInvoiceStatus = useCrmStore(s => s.editInvoiceStatus);

  const [selectedPaymode, setSelectedPaymode] = useState([]);
  const [paymodeDialog, setPaymodeDialog] = useState(false);
  const togglePaymodeDialog = () => setPaymodeDialog(!paymodeDialog);

  const addInvoicePayment = useCrmStore(s => s.addInvoicePayment);
  const addInvoicePaymentStatus = useCrmStore(s => s.addInvoicePaymentStatus);

  const [selectedPaymentId, setSelectedPaymentId] = useState(null);
  const [selectedCancelId, setSelectedCancelId] = useState(null);

  const cancelInvoice = useCrmStore(s => s.cancelInvoice);
  const cancelInvoiceStatus = useCrmStore(s => s.cancelInvoiceStatus);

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

  const [loginData, setLoginData] = useState(null);
  useEffect(() => {
    getData(STORAGE_KEYS.LOGIN_DATA)
      .then(retrievedData => {
        if (retrievedData) {
          setLoginData(retrievedData);
          getStaffList({
            VENDOR_ID: retrievedData?.company_id,
            STAFF_ID: retrievedData?.employer_id,
          });
          getAllPaymentOptions({
            VENDOR_ID: retrievedData?.company_id,
          });
          setValue('status', 'All');
        } else {
        }
      })
      .catch(error => {});
  }, []);
  const [selectedFilterCount, setSelectedFilterCount] = useState(0);

  useEffect(() => {
    const data = getValues();
    if (loginData) {
      getAllInvoices({
        VENDOR_ID: loginData?.company_id,
        start: (currentPage - 1) * 10,
        search: {value: searchStrings},
        filter_paid:
          data?.status === 'Paid'
            ? '1'
            : data?.status === 'Pending'
            ? '0'
            : null,
        filterstaff: data?.staffToAssign?.ID,
        STAFF_ID: userId,
        filter_date_start:
          data?.fromDate &&
          dayjs(data?.fromDate).format('YYYY-MM-DDTHH:mm:ss[Z]'),
        filter_date_end:
          data?.toDate && dayjs(data?.toDate).format('YYYY-MM-DDTHH:mm:ss[Z]'),
      }).then(res => {
        setTotalPages(
          res?.data?.recordsFiltered === 0
            ? 1
            : Math.ceil(res?.data?.recordsFiltered / 10),
        );
      });
      const filters = [
        data?.staffToAssign,
        data?.status,
        data?.fromDate,
        data?.toDate,
      ];

      // Step 3: Use reduce on the array to count selected filters
      const selectedCount = filters.reduce(
        (count, filter) => (filter ? count + 1 : count),
        0,
      );

      setSelectedFilterCount(selectedCount);
    }
  }, [
    loginData,
    done,
    currentPage,
    deleteRowStatus,
    addInvoiceStatus,
    editInvoiceStatus,
    cancelInvoiceStatus,
    addInvoicePaymentStatus,
  ]);
  const onAddPayment = () => {
    const data = getValues();
    const params = {
      VENDOR_ID: loginData?.company_id,
      ID: selectedPaymentId?.ID,
      PAYMENT_AMOUNT: data?.receivedAmount,
      PAYMENT_DATE: dayjs(data?.paymentDate).format('YYYY-MM-DDTHH:mm:ss[Z]'),
      TRANSACTION_ID: data?.transactionId,
      PAYMENT_MODE: data?.paymentMode?.TITLE,
      PAYMENT_NOTE: data?.leaveNote,
      TDS_AMOUNT: data?.tdsAmount,
      TDS_PERCENTAGE: data?.tdsPercentage,
      STAFF_ID: loginData?.employer_id,
    };
    addInvoicePayment(params);
    setFormModalVisible(false);
    setValue('leaveNote', null);
    setValue('paymentDate', new Date());
    setValue('paymentMode', null);
    setValue('receivedAmount', null);
    setValue('transactionId', null);
    setValue('tdsAmount', 0);
    setValue('tdsPercentage', '10');
    setChecked(false);
  };
  const [checked, setChecked] = useState(false);
  const toggleCheckbox = () => {
    setChecked(!checked);
  };
  const checkedIcon = () => (
    <Icon name="check-box" type="material" color={THEME_COLOR} size={24} />
  );
  const unCheckedIcon = () => (
    <Icon
      name="check-box-outline-blank"
      type="material"
      color={THEME_COLOR}
      size={24}
    />
  );
  const onCancel = () => {
    const data = getValues();
    const params = {
      cancelinvoiceremark: data?.cancelRemark,
      cancelinvoiceid: selectedCancelId,
    };
    cancelInvoice(params);
    setCancelModalVisible(false);
    setValue('cancelRemark', null);
  };
  const [submit, setSubmit] = useState(false);

  useEffect(() => {
    if (selectedPaymentId) {
      const totalAmount = parseFloat(
        selectedPaymentId?.AMOUNT.replace('Rs. ', ''),
      );
      const totalPaid = parseFloat(selectedPaymentId?.TOTAL_PAID ?? '0');
      const dueAmount = totalAmount - totalPaid;
      const invoiceTotal =
        parseFloat(selectedPaymentId?.INVOICE_TOTAL) -
        parseFloat(selectedPaymentId?.DISCOUNT_VALUE);
      const data = getValues();

      if (checked) {
        const TDSAmount = (invoiceTotal * data?.tdsPercentage) / 100;
        setValue(
          'receivedAmount',
          (dueAmount - TDSAmount).toFixed(2).toString(),
        );
        setValue('tdsAmount', TDSAmount.toFixed(2).toString());
      } else {
        setValue('receivedAmount', dueAmount.toFixed(2).toString());
      }
    }
  }, [selectedPaymentId, checked, getValues('tdsPercentage')]);

  return (
    <BaseView>
      <Loader
        loading={
          allInvoiceStatus === STATUS.FETCHING ||
          staffListStatus === STATUS.FETCHING ||
          paymentOptionsStatus === STATUS.FETCHING
        }
      />
      {currentRouteName === ROUTES.INVOICES_SCREEN_HOME && (
        <BackButton
          title={'Invoices'}
          titleColor={THEME_COLOR}
          iconColor={THEME_COLOR}
        />
      )}
      <ScrollView stickyHeaderIndices={[1]} ref={scrollViewRef}>
        <CustomButton
          title={'Add Invoices'}
          buttonStyle={{backgroundColor: THEME_COLOR}}
          onPress={() =>
            navigation.navigate(ROUTES.ADD_INVOICE_SCREEN, {
              from: 'Sales',
              isAdmin: loginData?.employer_position_id === 'admin',
              customerData: null,
              loginData,
              staffListData,
            })
          }
          containerStyle={{marginHorizontal: 30}}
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
          <View
            style={[
              leadStyles.searchBarContainer,
              {
                borderColor: focused ? THEME_COLOR : 'transparent',
                borderWidth: focused ? 1 : 0,
              },
            ]}>
            <SearchBar
              containerStyle={leadStyles.searchBarContainerStyle}
              style={leadStyles.searchBarStyle}
              inputContainerStyle={leadStyles.searchBarInputContainerStyle}
              value={searchStrings}
              onChangeText={txt => setSearchStrings(txt)}
              leftIconContainerStyle={leadStyles.leftContainerStyle}
              placeholder="Search Invoice"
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
                  right: 15,
                }}
                badgeStyle={{backgroundColor: ERROR_COLOR}}
              />
            </TouchableOpacity>
          </View>
        </View>

        <RenderEmptyData
          myData={allInvoiceData}
          text={'No Invoices Yet!'}
          textColor={THEME_COLOR}
        />

        <View style={{paddingHorizontal: 12}}>
          {allInvoiceData?.map(item => (
            <InvoiceCard
              key={item?.ID}
              invoiceData={item}
              loginData={loginData}
              isAdmin={loginData?.employer_position_id === 'admin'}
              staffListData={staffListData}
              from={'Sales'}
              fallback={id => {
                setFormModalVisible(true);
                setSelectedPaymentId(id);
              }}
              cancel={id => {
                setCancelModalVisible(true);
                setSelectedCancelId(id);
              }}
            />
          ))}
        </View>
      </ScrollView>

      <Modal
        transparent={true}
        visible={formModalVisible}
        onRequestClose={() => {
          setFormModalVisible(false);
          setValue('leaveNote', null);
          setValue('paymentDate', new Date());
          setValue('paymentMode', null);
          setValue('transactionId', null);
          setValue('tdsAmount', 0);
          setValue('tdsPercentage', '10');
          setChecked(false);
        }}>
        <ScrollView contentContainerStyle={{flexGrow: 1}}>
          <TouchableOpacity
            style={[
              leadStyles.modalContainer,
              {flex: 1, justifyContent: 'center'},
            ]}
            onPress={() => {
              setFormModalVisible(false);
              setValue('leaveNote', null);
              setValue('paymentDate', new Date());
              setValue('paymentMode', null);
              setValue('transactionId', null);
              setValue('tdsAmount', 0);
              setValue('tdsPercentage', '10');
              setChecked(false);
            }}>
            <TouchableOpacity
              style={[leadStyles.modal, {flex: 0, paddingHorizontal: 20}]}
              activeOpacity={1}>
              <Text style={appStyles.title} mt={16} mb={16}>
                Add Payment
              </Text>
              {!selectedPaymentId?.TOTAL_PAID && (
                <CheckBox
                  title="Is TDS?"
                  checked={checked}
                  onPress={toggleCheckbox}
                  containerStyle={styles.checkContainerStyle}
                  checkedIcon={checkedIcon()}
                  uncheckedIcon={unCheckedIcon()}
                  titleProps={{
                    style: {
                      color: THEME_COLOR,
                      fontSize: 18,
                      fontFamily: PRIMARY_SEMIBOLD,
                      marginLeft: 20,
                    },
                  }}
                />
              )}

              {checked && (
                <View style={appStyles.rowSpread}>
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
                        placeholder="Tds Percentage"
                        label="Tds Percentage"
                        labelStyle={styles.labelStyle}
                        inputContainerStyle={styles.inputContainerStyle}
                        containerStyle={{flex: 1}}
                        onEndEditing={() => setSubmit(!submit)}
                      />
                    )}
                    name="tdsPercentage"
                    defaultValue=""
                  />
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
                        placeholder="TDS Amount"
                        editable={false}
                        label="TDS Amount"
                        labelStyle={styles.labelStyle}
                        inputContainerStyle={styles.inputContainerStyle}
                        keyboardType="numeric"
                        containerStyle={{flex: 1}}
                      />
                    )}
                    name="tdsAmount"
                    defaultValue=""
                  />
                </View>
              )}

              <View style={appStyles.rowSpread}>
                <Controller
                  control={control}
                  rules={{
                    required: true,
                  }}
                  render={({field: {onChange, onBlur, value}}) => (
                    <View style={{flex: 1}}>
                      <CustomInput
                        onBlur={onBlur}
                        onChangeText={onChange}
                        value={value}
                        placeholder="Amount"
                        editable={!checked}
                        label="Amount"
                        labelStyle={styles.labelStyle}
                        inputContainerStyle={styles.inputContainerStyle}
                        keyboardType="numeric"
                      />
                    </View>
                  )}
                  name="receivedAmount"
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
                      onPress={() => setPaymodeDialog(true)}>
                      <CustomInput
                        onBlur={onBlur}
                        onChangeText={onChange}
                        value={value?.TITLE}
                        placeholder="Payment Mode"
                        editable={false}
                        rightIcon={{type: 'ant-design', name: 'down', size: 18}}
                        inputContainerStyle={leadStyles.inputContainerStyle}
                      />
                    </TouchableOpacity>
                  )}
                  name="paymentMode"
                  defaultValue=""
                />
              </View>
              <View style={appStyles.row}>
                <Controller
                  control={control}
                  rules={{
                    required: true,
                  }}
                  render={({field: {onChange, onBlur, value}}) => (
                    <TouchableOpacity
                      style={leadStyles.containerStyle}
                      onPress={() => setOpenPaymentPicker(true)}>
                      <CustomInput
                        value={dayjs(value).format('YYYY-MM-DD')}
                        editable={false}
                        placeholder="Payment Date"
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
                  )}
                  name="paymentDate"
                  defaultValue=""
                />

                <Controller
                  control={control}
                  rules={{
                    required: true,
                  }}
                  render={({field: {onChange, onBlur, value}}) => (
                    <View style={{flex: 1}}>
                      <CustomInput
                        onBlur={onBlur}
                        onChangeText={onChange}
                        value={value}
                        placeholder="Transaction Id"
                        label="Transaction Id"
                        labelStyle={styles.labelStyle}
                        inputContainerStyle={styles.inputContainerStyle}
                      />
                    </View>
                  )}
                  name="transactionId"
                  defaultValue=""
                />
              </View>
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
                    placeholder="Leave a note"
                    label="Leave a note"
                    labelStyle={styles.labelStyle}
                    inputContainerStyle={styles.inputContainerStyle}
                  />
                )}
                name="leaveNote"
                defaultValue=""
              />
              <CustomButton
                title={'Submit'}
                containerStyle={{alignSelf: 'center', marginBottom: 20}}
                buttonStyle={{backgroundColor: THEME_COLOR}}
                onPress={onAddPayment}
                loading={addInvoicePaymentStatus === STATUS.FETCHING}
              />
            </TouchableOpacity>
          </TouchableOpacity>
        </ScrollView>
      </Modal>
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
                marginBottom: 20,
              }}>
              <Text style={appStyles.title}>Filters</Text>
              <View style={appStyles.rowSpread}>
                <TouchableOpacity
                  onPress={() => {
                    setValue('staffToAssign', null);
                    setValue('status', 'All');
                    setValue('fromDate', null);
                    setValue('toDate', null);
                  }}>
                  <Text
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
                        value={value?.NAME}
                        placeholder="Select Staff"
                        editable={false}
                        rightIcon={{type: 'ant-design', name: 'down', size: 18}}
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
                    style={leadStyles.containerStyle}
                    onPress={() => setStatusDialog(true)}>
                    <CustomInput
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      placeholder="Select Payment Status"
                      editable={false}
                      rightIcon={{type: 'ant-design', name: 'down', size: 18}}
                      inputContainerStyle={leadStyles.inputContainerStyle}
                    />
                  </TouchableOpacity>
                )}
                name="status"
                defaultValue=""
              />
            </View>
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
                    onPress={() => setOpenFromDatePicker(true)}>
                    <CustomInput
                      onChangeText={onChange}
                      onBlur={onBlur}
                      value={value && dayjs(value).format('YYYY-MM-DD')}
                      editable={false}
                      placeholder="From Date"
                      inputContainerStyle={leadStyles.inputContainerStyle}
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
                    onPress={() => setOpenToDatePicker(true)}>
                    <CustomInput
                      onChangeText={onChange}
                      onBlur={onBlur}
                      value={value && dayjs(value).format('YYYY-MM-DD')}
                      placeholder="To Date"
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
                )}
                name="toDate"
                defaultValue=""
              />
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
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
        visible={cancelModalVisible}
        onRequestClose={() => setCancelModalVisible(false)}>
        <TouchableOpacity
          style={[
            leadStyles.modalContainer,
            {flex: 1, justifyContent: 'center'},
          ]}
          onPress={() => setCancelModalVisible(false)}>
          <TouchableOpacity
            style={[leadStyles.modal, {flex: 0, paddingHorizontal: 20}]}
            activeOpacity={1}>
            <Text style={appStyles.title} mt={16} mb={16}>
              Cancel Invoice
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
                  placeholder="Remarks"
                  label="Remarks"
                  labelStyle={styles.labelStyle}
                  inputContainerStyle={styles.inputContainerStyle}
                />
              )}
              name="cancelRemark"
              defaultValue=""
            />

            <CustomButton
              title={'Submit'}
              containerStyle={{alignSelf: 'center', marginBottom: 20}}
              buttonStyle={{backgroundColor: THEME_COLOR}}
              onPress={onCancel}
              loading={cancelInvoiceStatus === STATUS.FETCHING}
            />
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
      <StaffSelectDialog
        visible={staffDialog}
        toggle={toggleStaffDialog}
        data={staffListData?.staffs}
        setValue={setValue}
        setSelectedValue={setSelectedStaff}
      />
      <StatusSelectDialog2
        visible={statusDialog}
        toggle={toggleStatusDialog}
        data={['All', 'Paid', 'Pending']}
        setValue={setValue}
        setSelectedValue={setSelectedStatus}
      />
      <PaymentModeSelectDialog
        visible={paymodeDialog}
        toggle={togglePaymodeDialog}
        data={allPaymentOptions}
        setValue={setValue}
        setSelectedValue={setSelectedPaymode}
        // loading={loading}
      />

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

      <DateTimePickerModal
        isVisible={openPaymentPicker}
        mode="date"
        onConfirm={res => {
          setOpenPaymentPicker(false);
          setValue('paymentDate', res);
        }}
        onCancel={() => {
          setOpenPaymentPicker(false);
        }}
        is24Hour={true}
        timePickerModeAndroid="clock"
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

export default InvoicesScreen;
