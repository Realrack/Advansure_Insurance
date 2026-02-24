/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react/no-unstable-nested-components */
import React, {useEffect, useState} from 'react';
import BaseView from '../../../../components/baseView';
import Text from '../../../../components/customText';
import BackButton from '../../../../components/backButton';
import {
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  BACKGROUNDCOLOR,
  BLACK,
  ERROR_COLOR,
  GRAY_COLOR,
  PRIMARY,
  PRIMARY_BOLD,
  PRIMARY_SEMIBOLD,
  SECONDARY,
  SUCCESS_COLOR,
  TERTIARY,
  THEME_COLOR,
  WARNING_COLOR,
  WHITE,
  appStyles,
} from '../../../../theme';
import {CheckBox, Icon} from '@rneui/themed';
import {ICON_ORIGIN, STATUS} from '../../../../constants';
import RNImmediatePhoneCall from 'react-native-immediate-phone-call';
import {useNavigation, useRoute} from '@react-navigation/native';
import {ROUTES} from '../../../../navigation/routes';
import {CardItem} from '../../../../components/cardItem';
import dayjs from 'dayjs';
import CustomButton from '../../../../components/customButton';
import {useCrmStore} from '../../../../store/useCrmStore';
import {RenderEmptyData} from '../../../../components/renderEmptyData';
import Loader from '../../../../components/loader';
import {ProposalCard} from '../Sales/proposals';
import {InvoiceCard} from '../Sales/invoices';
import CustomInput from '../../../../components/customInput';
import {Controller, useForm} from 'react-hook-form';
import {leadStyles} from '../Leads/myLeads';
import {PaymentModeSelectDialog} from '../../../../components/staffSelectDialog';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import {useAppStore} from '../../../../store/useAppStore';
import Timeline from 'react-native-timeline-flatlist';
import {useQuery} from '@tanstack/react-query';
import {apis} from '../../../../service/api';
import {size} from 'lodash';

const CustomerDetailScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const isAdmin = useAppStore(s => s.isAdmin);
  const userId = useAppStore(s => s.userId);
  const {customerData, loginData, staffListData} = route.params;
  const vendorId = useAppStore(s => s.vendorId);
  const [selectedButton, setSelectedButton] = useState(1);
  const salesStatus = useAppStore(s => s.salesStatus);
  const buttons = [
    {id: 1, label: 'Profile'},
    {id: 2, label: 'Follow Up'},
    ...(salesStatus ? [{id: 3, label: 'Proposal'}] : []),
    ...(salesStatus ? [{id: 4, label: 'Invoice'}] : []),
  ];
  //updating the state value when user press toggle buttons
  const handleButtonPress = buttonId => {
    setSelectedButton(buttonId);
  };

  const {data: customFieldValues, isLoading: isCustomFieldValuesLoading} =
    useQuery({
      queryKey: ['CustomFieldValuesCustomer', customerData?.ID],
      queryFn: async () => {
        const res = await apis.getCustomerCustomFieldValues({
          VENDOR_ID: vendorId,
          ID: customerData?.ID,
        });
        return res.data?.data;
      },
      enabled: !!(vendorId && customerData?.ID),
    });

  const getAllCustomersReminders = useCrmStore(s => s.getAllCustomersReminders);
  const getAllCustomersRemindersStatus = useCrmStore(
    s => s.getAllCustomersRemindersStatus,
  );
  const allCustomersReminderData = useCrmStore(s => s.allCustomersReminderData);
  const customerFollowUpStatus = useCrmStore(s => s.customerFollowUpStatus);

  const [timeData, setTimeData] = useState(null);

  useEffect(() => {
    if (selectedButton === 2) {
      getAllCustomersReminders({
        VENDOR_ID: loginData?.company_id,
        CUSTOMER_ID: customerData?.ID,
        STAFF_ID: isAdmin ? null : loginData?.employer_id,
      }).then(res => {
        const tempArr = res?.data?.data?.map(item => {
          return {
            time: dayjs(item?.DATE_ADDED).format('DD MMM, YY hh:mm a'),
            title: item?.TITLE,
            description:
              (item?.DURATION ? `Duration: ${item.DURATION} hrs\n` : '') +
              (item?.REMARKS ? `Remarks: ${item.REMARKS}` : '') +
              ((item?.TITLE === 'Interested' ||
                item?.TITLE === 'Call Back' ||
                item?.TITLE === 'Follow Up') &&
              item?.REMARKS &&
              item?.REMINDER_DATE
                ? '\n'
                : '') +
              ((item?.TITLE === 'Interested' ||
                item?.TITLE === 'Call Back' ||
                item?.TITLE === 'Follow Up') &&
              item?.REMINDER_DATE
                ? `Reminder Time: ${dayjs(item.REMINDER_DATE).format(
                    'DD MMM, YY hh:mm a',
                  )}`
                : ''),
          };
        });
        setTimeData(tempArr);
      });
    }
  }, [selectedButton, customerFollowUpStatus]);
  const getCustomerProposals = useCrmStore(s => s.getCustomerProposals);
  const getCustomerProposalsStatus = useCrmStore(
    s => s.getCustomerProposalsStatus,
  );
  const customerProposalsData = useCrmStore(s => s.customerProposalsData);
  const addProposalStatus = useCrmStore(s => s.addProposalStatus);
  const deleteRowStatus = useCrmStore(s => s.deleteRowStatus);
  const editProposalStatus = useCrmStore(s => s.editProposalStatus);
  const getCustomerInvoices = useCrmStore(s => s.getCustomerInvoices);
  const customerInvoiceStatus = useCrmStore(s => s.customerInvoiceStatus);
  const customerInvoiceData = useCrmStore(s => s.customerInvoiceData);
  const addInvoiceStatus = useCrmStore(s => s.addInvoiceStatus);
  const editInvoiceStatus = useCrmStore(s => s.editInvoiceStatus);
  const getAllPaymentOptions = useCrmStore(s => s.getAllPaymentOptions);
  const paymentOptionsStatus = useCrmStore(s => s.paymentOptionsStatus);
  const allPaymentOptions = useCrmStore(s => s.allPaymentOptions);
  const [formModalVisible, setFormModalVisible] = useState(false);
  const [cancelModalVisible, setCancelModalVisible] = useState(false);
  const [PaymentData] = useState({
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
    defaultValues: PaymentData,
  });
  const [selectedPaymode, setSelectedPaymode] = useState([]);
  const [paymodeDialog, setPaymodeDialog] = useState(false);
  const togglePaymodeDialog = () => setPaymodeDialog(!paymodeDialog);
  const [openPaymentPicker, setOpenPaymentPicker] = useState(false);
  const addInvoicePayment = useCrmStore(s => s.addInvoicePayment);
  const addInvoicePaymentStatus = useCrmStore(s => s.addInvoicePaymentStatus);
  const [selectedPaymentId, setSelectedPaymentId] = useState(null);
  const [selectedCancelId, setSelectedCancelId] = useState(null);
  const cancelInvoice = useCrmStore(s => s.cancelInvoice);
  const cancelInvoiceStatus = useCrmStore(s => s.cancelInvoiceStatus);
  const [proposalCurrentPage, setProposalCurrentPage] = useState(1);
  const [proposalTotalPages, setProposalTotalPages] = useState(1);
  const handleProposalPageChange = newPage => {
    if (newPage >= 1 && newPage <= proposalTotalPages) {
      setProposalCurrentPage(newPage);
    }
  };
  const handleProposalFirstPage = () => {
    handleProposalPageChange(1);
  };
  const handleProposalLastPage = () => {
    handleProposalPageChange(proposalTotalPages);
  };
  useEffect(() => {
    if (selectedButton === 3) {
      getCustomerProposals({
        VENDOR_ID: loginData?.company_id,
        CUSTOMER_ID: customerData?.ID,
        // filter_staff: isAdmin ? null : loginData?.employer_id,
        start: (proposalCurrentPage - 1) * 10,
        STAFF_ID: userId,
      }).then(res => {
        setProposalTotalPages(
          res?.data?.recordsFiltered === 0
            ? 1
            : Math.ceil(res?.data?.recordsFiltered / 10),
        );
      });
    }
  }, [
    selectedButton,
    addProposalStatus,
    deleteRowStatus,
    editProposalStatus,
    addInvoiceStatus,
    proposalCurrentPage,
  ]);
  const [invoiceCurrentPage, setInvoiceCurrentPage] = useState(1);
  const [invoiceTotalPages, setInvoiceTotalPages] = useState(1);
  const handleInvoicePageChange = newPage => {
    if (newPage >= 1 && newPage <= invoiceTotalPages) {
      setInvoiceCurrentPage(newPage);
    }
  };
  const handleInvoiceFirstPage = () => {
    handleInvoicePageChange(1);
  };
  const handleInvoiceLastPage = () => {
    handleInvoicePageChange(invoiceTotalPages);
  };
  useEffect(() => {
    if (selectedButton === 4) {
      getCustomerInvoices({
        VENDOR_ID: loginData?.company_id,
        CUSTOMER_ID: customerData?.ID,
        start: (invoiceCurrentPage - 1) * 10,
        STAFF_ID: userId,
      }).then(res => {
        setInvoiceTotalPages(
          res?.data?.recordsFiltered === 0
            ? 1
            : Math.ceil(res?.data?.recordsFiltered / 10),
        );
      });
    }
  }, [
    selectedButton,
    addInvoiceStatus,
    editInvoiceStatus,
    addInvoicePaymentStatus,
    cancelInvoiceStatus,
    invoiceCurrentPage,
  ]);
  useEffect(() => {
    if (selectedButton === 4) {
      getAllPaymentOptions({
        VENDOR_ID: loginData?.company_id,
      });
    }
  }, [selectedButton]);
  const RenderContent = () => {
    if (selectedButton === 1) {
      const description = customerData?.DESCRIPTION || '';
      // Replace <br> with newline characters
      const formattedDescription = description.replace(/<br\s*\/?>/g, '\n');
      return (
        <BaseView style={{padding: 16, backgroundColor: BACKGROUNDCOLOR}}>
          <CardItem
            placeholder={'Name'}
            value={customerData?.NAME}
            placeholderColor={THEME_COLOR}
            valueColor={BLACK}
          />
          {customerData?.COMPANY && (
            <CardItem
              placeholder={'Company'}
              value={customerData?.COMPANY}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}
          {customerData?.PHONE && (
            <CardItem
              placeholder={'Phone'}
              value={customerData?.PHONE}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}
          {customerData?.EMAIL && (
            <CardItem
              placeholder={'Email'}
              value={customerData?.EMAIL}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}

          {customerData?.WEBSITE && (
            <CardItem
              placeholder={'Website'}
              value={customerData?.WEBSITE}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}
          {customerData?.GST && (
            <CardItem
              placeholder={'GST Number'}
              value={customerData?.GST}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}

          {customerData?.ADDRESS && (
            <CardItem
              placeholder={'Address'}
              value={customerData?.ADDRESS}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}
          {customerData?.CITY && (
            <CardItem
              placeholder={'City'}
              value={customerData?.CITY}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}
          {customerData?.STATE && (
            <CardItem
              placeholder={'State'}
              value={customerData?.STATE}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}
          {customerData?.ZIPCODE && (
            <CardItem
              placeholder={'Zipcode'}
              value={customerData?.ZIPCODE}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}
          {size(customFieldValues?.customfields) > 0 &&
            customFieldValues?.customfields?.map(
              item =>
                item?.FIELD_VALUE !== null && (
                  <CardItem
                    key={item?.ID}
                    placeholder={item?.FIELD_NAME}
                    value={
                      item?.FIELD_TYPE === 'datepicker'
                        ? dayjs(item?.FIELD_VALUE).format('DD MMMM, YYYY')
                        : item?.FIELD_VALUE
                    }
                    placeholderColor={THEME_COLOR}
                    valueColor={BLACK}
                  />
                ),
            )}

          {customerData?.FOLLOW_UP && (
            <CardItem
              placeholder={'Last follow up'}
              value={customerData?.FOLLOW_UP}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}

          {customerData?.TAGS && (
            <CardItem
              style={{
                backgroundColor: SECONDARY,
                paddingHorizontal: 4,
                borderRadius: 4,
              }}
              placeholder={'Items'}
              value={customerData?.TAGS}
              placeholderColor={BLACK}
              valueColor={BLACK}
            />
          )}
          {customerData?.DESCRIPTION && (
            <CardItem
              placeholder={'Description'}
              value={formattedDescription}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}
          <CardItem
            placeholder={'Added on'}
            value={customerData?.DATE_ADDED}
            placeholderColor={THEME_COLOR}
            valueColor={BLACK}
          />
        </BaseView>
      );
    } else if (selectedButton === 2) {
      return (
        <BaseView style={{padding: 8, backgroundColor: BACKGROUNDCOLOR}}>
          <CustomButton
            title={'Add FollowUp'}
            buttonStyle={{backgroundColor: THEME_COLOR}}
            onPress={() => {
              navigation.navigate(ROUTES.ADD_FOLLOWUP_SCREEN, {
                customerData,
                loginData,
                from: 'Customer',
              });
            }}
          />
          <RenderEmptyData
            myData={allCustomersReminderData}
            text={'No Follow-Ups Yet!'}
            textColor={THEME_COLOR}
            style={{marginTop: 0}}
          />

          {/* {allCustomersReminderData?.map(item => (
            <View
              key={item?.ID}
              style={{
                backgroundColor: WHITE,
                ...appStyles.shadow,
                borderRadius: 10,
                margin: 10,
                marginTop: 20,
                marginBottom: 10,
                padding: 8,
              }}>
              <CardItem
                placeholder={'Title'}
                value={item?.TITLE}
                placeholderColor={TEXT_COLOR_SECONDARY}
                valueColor={THEME_COLOR}
              />
              <CardItem
                placeholder={'Remarks'}
                value={item?.REMARKS}
                placeholderColor={TEXT_COLOR_SECONDARY}
                valueColor={THEME_COLOR}
              />
              <CardItem
                placeholder={'Reminder Date'}
                value={dayjs(item?.REMINDER_DATE).format('DD/MM/YY HH:mm a')}
                placeholderColor={TEXT_COLOR_SECONDARY}
                valueColor={THEME_COLOR}
              />
              <CardItem
                placeholder={'Added Date'}
                value={item?.DATE_ADDED}
                placeholderColor={TEXT_COLOR_SECONDARY}
                valueColor={THEME_COLOR}
              />
            </View>
          ))} */}
          <Timeline
            data={timeData}
            circleSize={20}
            circleColor={SUCCESS_COLOR}
            lineColor={SUCCESS_COLOR}
            timeContainerStyle={{minWidth: 52, marginTop: -5}}
            timeStyle={{
              textAlign: 'center',
              backgroundColor: WARNING_COLOR,
              color: 'white',
              padding: 5,
              borderRadius: 13,
            }}
            descriptionStyle={{color: THEME_COLOR}}
            titleStyle={{color: THEME_COLOR}}
            options={{
              style: {paddingTop: 15},
            }}
          />
        </BaseView>
      );
    } else if (selectedButton === 3) {
      return (
        <BaseView
          style={{
            padding: 8,
            backgroundColor: BACKGROUNDCOLOR,
            marginBottom: 40,
          }}>
          <CustomButton
            title={'Add Proposal'}
            buttonStyle={{backgroundColor: THEME_COLOR}}
            onPress={() => {
              navigation.navigate(ROUTES.ADD_PROPOSAL_SCREEN, {
                from: 'Customer',
                isAdmin,
                customerData,
                loginData,
                staffListData,
              });
            }}
          />
          <RenderEmptyData
            myData={customerProposalsData}
            text={'No Proposals Yet!'}
            textColor={THEME_COLOR}
            style={{marginTop: 0}}
          />
          <View style={{height: 20}} />

          {customerProposalsData?.map(item => (
            <ProposalCard
              key={item?.ID}
              proposalData={item}
              vendorId={vendorId}
              staffListData={staffListData}
              from={'Customer'}
            />
          ))}
        </BaseView>
      );
    } else if (selectedButton === 4) {
      return (
        <BaseView
          style={{
            padding: 8,
            backgroundColor: BACKGROUNDCOLOR,
            marginBottom: 40,
          }}>
          <CustomButton
            title={'Add Invoice'}
            buttonStyle={{backgroundColor: THEME_COLOR}}
            onPress={() => {
              navigation.navigate(ROUTES.ADD_INVOICE_SCREEN, {
                from: 'Customer',
                isAdmin,
                customerData,
                loginData,
                staffListData,
              });
            }}
          />
          <RenderEmptyData
            myData={customerInvoiceData}
            text={'No Invoices Yet!'}
            textColor={THEME_COLOR}
            style={{marginTop: 0}}
          />
          <View style={{height: 20}} />

          {customerInvoiceData?.map(item => (
            <InvoiceCard
              key={item?.ID}
              invoiceData={item}
              loginData={loginData}
              isAdmin={isAdmin}
              staffListData={staffListData}
              from={'Customer'}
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
        </BaseView>
      );
    }
  };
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
    <BaseView style={{backgroundColor: SECONDARY}}>
      <Loader
        loading={
          getCustomerProposalsStatus === STATUS.FETCHING ||
          getAllCustomersRemindersStatus === STATUS.FETCHING ||
          customerInvoiceStatus === STATUS.FETCHING ||
          paymentOptionsStatus === STATUS.FETCHING ||
          isCustomFieldValuesLoading
        }
      />
      <BackButton
        title={'Customer Detail'}
        titleColor={THEME_COLOR}
        iconColor={THEME_COLOR}
      />
      <ScrollView
        contentContainerStyle={{flexGrow: 1}}
        stickyHeaderIndices={[4]}
        showsVerticalScrollIndicator={false}>
        <Text mt={20} style={styles.tempImg}>
          {customerData?.NAME?.slice(0, 1)}
        </Text>
        <Text
          style={{...appStyles.title, color: THEME_COLOR}}
          ta={'center'}
          mt={20}>
          {customerData?.NAME}
        </Text>
        <Text style={styles.companyName} color={THEME_COLOR}>
          {customerData?.COMPANY ?? 'na'}
        </Text>
        <View
          style={{
            ...appStyles.row,
            justifyContent: 'space-evenly',
            marginTop: 20,
          }}>
          <View>
            <TouchableOpacity
              style={[styles.iconTouch, {backgroundColor: WHITE}]}
              onPress={() => {
                RNImmediatePhoneCall.immediatePhoneCall(
                  `${customerData?.PHONE?.match(/\d{10}$/)[0]}`,
                );
                navigation.navigate(ROUTES.LEAD_AFTER_CALL_SCREEN, {
                  customerData,
                  from: 'Customer',
                });
              }}>
              <Icon
                name="phone"
                type={ICON_ORIGIN.FONT_AWESOME}
                color={'#0057cc'}
                size={25}
              />
            </TouchableOpacity>
            <Text
              ff={PRIMARY_SEMIBOLD}
              color={THEME_COLOR}
              fs={14}
              ta={'center'}>
              Phone
            </Text>
          </View>
          <View>
            <TouchableOpacity
              style={[styles.iconTouch, {backgroundColor: '#fff'}]}
              onPress={() =>
                Linking.openURL(
                  `whatsapp://send?phone=+91${
                    customerData?.PHONE?.match(/\d{10}$/)[0]
                  }&text=${encodeURIComponent('Hello')}`,
                )
              }>
              <Icon
                name="whatsapp"
                type={ICON_ORIGIN.FONT_AWESOME}
                color="#77d952"
                size={25}
              />
            </TouchableOpacity>
            <Text
              ff={PRIMARY_SEMIBOLD}
              color={THEME_COLOR}
              fs={14}
              ta={'center'}>
              Whatsapp
            </Text>
          </View>
          <View>
            <TouchableOpacity
              style={[styles.iconTouch, {backgroundColor: WHITE}]}
              onPress={() =>
                Linking.openURL(
                  `mailto:${customerData?.EMAIL}?subject=${encodeURIComponent(
                    'Lead Subject',
                  )}&body=${encodeURIComponent('body items')}`,
                )
              }>
              <Icon
                name="email-outline"
                type={ICON_ORIGIN.MATERIAL_COMMUNITY}
                color={ERROR_COLOR}
                size={25}
              />
            </TouchableOpacity>
            <Text
              ff={PRIMARY_SEMIBOLD}
              color={THEME_COLOR}
              fs={14}
              ta={'center'}>
              Mail
            </Text>
          </View>
        </View>
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 0,
            backgroundColor: SECONDARY,
          }}>
          <View style={styles.buttonGroup}>
            {buttons.map(button => (
              <TouchableOpacity
                key={button.id}
                onPress={() => handleButtonPress(button.id)}>
                <Text
                  style={[
                    styles.buttonText,
                    selectedButton === button.id && styles.selectedButtonText,
                  ]}>
                  {button.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <RenderContent />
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
      <PaymentModeSelectDialog
        visible={paymodeDialog}
        toggle={togglePaymodeDialog}
        data={allPaymentOptions}
        setValue={setValue}
        setSelectedValue={setSelectedPaymode}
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
      {selectedButton === 4 && (
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: 10,
            backgroundColor: BACKGROUNDCOLOR,
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
          }}>
          <TouchableOpacity
            onPress={() => handleInvoicePageChange(invoiceCurrentPage - 1)}
            disabled={invoiceCurrentPage === 1}
            style={{marginRight: 10}}>
            <Icon
              name="chevron-back"
              type="ionicon"
              color={invoiceCurrentPage === 1 ? '#999' : PRIMARY}
              size={30}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleInvoiceFirstPage}
            disabled={invoiceCurrentPage === 1}
            style={{marginRight: 10}}>
            <Text style={{color: invoiceCurrentPage === 1 ? '#999' : PRIMARY}}>
              First
            </Text>
          </TouchableOpacity>
          <Text
            color={
              THEME_COLOR
            }>{`Page ${invoiceCurrentPage} of ${invoiceTotalPages}`}</Text>

          <TouchableOpacity
            onPress={handleInvoiceLastPage}
            disabled={invoiceCurrentPage === invoiceTotalPages}
            style={{marginLeft: 10}}>
            <Text
              style={{
                color:
                  invoiceCurrentPage === invoiceTotalPages ? '#999' : PRIMARY,
              }}>
              Last
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleInvoicePageChange(invoiceCurrentPage + 1)}
            disabled={invoiceCurrentPage === invoiceTotalPages}
            style={{marginLeft: 10}}>
            <Icon
              name="chevron-forward"
              type="ionicon"
              color={
                invoiceCurrentPage === invoiceTotalPages ? '#999' : PRIMARY
              }
              size={30}
            />
          </TouchableOpacity>
        </View>
      )}
      {selectedButton === 3 && (
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: 10,
            backgroundColor: BACKGROUNDCOLOR,
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
          }}>
          <TouchableOpacity
            onPress={() => handleProposalPageChange(proposalCurrentPage - 1)}
            disabled={proposalCurrentPage === 1}
            style={{marginRight: 10}}>
            <Icon
              name="chevron-back"
              type="ionicon"
              color={proposalCurrentPage === 1 ? '#999' : PRIMARY}
              size={30}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleProposalFirstPage}
            disabled={proposalCurrentPage === 1}
            style={{marginRight: 10}}>
            <Text style={{color: proposalCurrentPage === 1 ? '#999' : PRIMARY}}>
              First
            </Text>
          </TouchableOpacity>
          <Text
            color={
              THEME_COLOR
            }>{`Page ${proposalCurrentPage} of ${proposalTotalPages}`}</Text>

          <TouchableOpacity
            onPress={handleProposalLastPage}
            disabled={proposalCurrentPage === proposalTotalPages}
            style={{marginLeft: 10}}>
            <Text
              style={{
                color:
                  proposalCurrentPage === proposalTotalPages ? '#999' : PRIMARY,
              }}>
              Last
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleProposalPageChange(proposalCurrentPage + 1)}
            disabled={proposalCurrentPage === proposalTotalPages}
            style={{marginLeft: 10}}>
            <Icon
              name="chevron-forward"
              type="ionicon"
              color={
                proposalCurrentPage === proposalTotalPages ? '#999' : PRIMARY
              }
              size={30}
            />
          </TouchableOpacity>
        </View>
      )}
    </BaseView>
  );
};
const styles = StyleSheet.create({
  tempImg: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: TERTIARY,
    textAlign: 'center',
    fontSize: 60,
    color: THEME_COLOR,
    verticalAlign: 'middle',
    alignSelf: 'center',
    marginTop: 20,
  },
  checkContainerStyle: {
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  companyName: {
    backgroundColor: TERTIARY,
    padding: 5,
    paddingHorizontal: 8,
    alignSelf: 'center',
    marginTop: 10,
    borderRadius: 15,
  },
  iconTouch: {
    backgroundColor: TERTIARY,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    alignSelf: 'center',
  },
  buttonGroup: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    marginTop: 20,
  },
  buttonText: {
    fontSize: 15,
    color: WHITE,
    fontFamily: PRIMARY_BOLD,
  },
  selectedButtonText: {
    borderBottomWidth: 4,
    borderColor: THEME_COLOR,
    paddingBottom: 4,
    color: THEME_COLOR,
  },
  containerStyle: {
    flex: 1,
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
});

export default CustomerDetailScreen;
