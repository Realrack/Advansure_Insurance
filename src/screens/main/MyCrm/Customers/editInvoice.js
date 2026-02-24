import React, {useEffect, useState} from 'react';
import {
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  TouchableOpacity,
} from 'react-native';
import {Icon} from '@rneui/themed';
import {Dropdown} from 'react-native-element-dropdown';
import {Controller, useForm} from 'react-hook-form';
import dayjs from 'dayjs';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import BaseView from '../../../../components/baseView';
import BackButton from '../../../../components/backButton';
import CustomInput from '../../../../components/customInput';
import CustomButton from '../../../../components/customButton';
import {
  CustomerSelectDialog,
  GroupSelectDialog,
  ItemSelectDialog,
  PaymentModeSelectDialog,
  StaffSelectDialog,
  TaxData,
  TaxSelectDialog,
  TaxTypeSelectDialog,
  VisitorSelectDialog,
} from '../../../../components/staffSelectDialog';
import {
  BLACK,
  GRAY_COLOR,
  PRIMARY_REGULAR,
  TEXT_COLOR_SECONDARY,
  WHITE,
  THEME_COLOR,
  SECONDARY,
  TERTIARY,
  appStyles,
  PRIMARY_BOLD,
  ERROR_COLOR,
} from '../../../../theme';
import Text from '../../../../components/customText';
import {leadStyles} from '../Leads/myLeads';
import {useNavigation, useRoute} from '@react-navigation/native';
import {useCrmStore} from '../../../../store/useCrmStore';
import UseStatusCheck from '../../../../constants/UseStatusCheck';
import Loader from '../../../../components/loader';
import {STATUS} from '../../../../constants';
import {showSuccessToast} from '../../../../utils/ToastManager';
import {AddInvoiceValidation, AddItemValidation} from '../../../../Validation';
import {useMutation} from '@tanstack/react-query';
import {apis} from '../../../../service/api';
import {useAppStore} from '../../../../store/useAppStore';

const EditInvoiceScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const isTeamLeader = useAppStore(s => s.isTeamLeader);
  const userId = useAppStore(s => s.userId);
  const {from, customerData, loginData, staffListData} = route.params;

  const getInvoiceDetail = useCrmStore(s => s.getInvoiceDetail);
  const invoiceDetailStatus = useCrmStore(s => s.invoiceDetailStatus);
  const invoiceDetails = useCrmStore(s => s.invoiceDetails);

  const getAllPaymentOptions = useCrmStore(s => s.getAllPaymentOptions);
  const paymentOptionsStatus = useCrmStore(s => s.paymentOptionsStatus);
  const allPaymentOptions = useCrmStore(s => s.allPaymentOptions);

  useEffect(() => {
    if (loginData && customerData) {
      getInvoiceDetail({
        VENDOR_ID: loginData?.company_id,
        ID: customerData?.ID,
      });
    }
  }, [loginData, customerData]);

  useEffect(() => {
    if (invoiceDetails && loginData) {
      getAllPaymentOptions({
        VENDOR_ID: loginData?.company_id,
      }).then(res => {
        if (res) {
          const tempArr = res?.data?.data?.filter(
            item => item?.ID == invoiceDetails?.PAYMENT_METHODS,
          );
          setValue('paymentMode', tempArr[0]);
        }
      });
    }
  }, [invoiceDetails, loginData]);

  const [ProposalData] = useState({
    staffToAssign: null,
    visitedBy: null,
    customerData: null,
    invNum: null,
    invoiceDate: null,
    dueDate: null,
    address: customerData?.ADDRESS,
    city: customerData?.CITY,
    state: customerData?.STATE,
    zipCode: customerData?.ZIPCODE,
    country: 'India',
    email: customerData?.EMAIL,
    phone: customerData?.PHONE,
    group: null,
    addItem: null,
    taxType: null,
    tax: null,
    description: null,
    longDescription: null,
    quantity: null,
    rate: null,
    clientNotes: null,
    terms: null,
    paymentMode: null,
  });
  const {
    control,
    setValue,
    getValues,
    handleSubmit,
    setFocus,
    formState: {errors},
  } = useForm({
    defaultValues: ProposalData,
  });
  const [dateChange, setDateChange] = useState(false);
  useEffect(() => {
    const invoiceDate = getValues('invoiceDate');
    const dueDateOneYearLater = new Date(invoiceDate);
    dueDateOneYearLater.setFullYear(dueDateOneYearLater.getFullYear() + 1);

    // Update the state with the calculated dueDate
    setValue('dueDate', dueDateOneYearLater);
  }, [getValues('invoiceDate'), dateChange]);
  const getAllSaleItems = useCrmStore(s => s.getAllSaleItems);
  const getItemsStatus = useCrmStore(s => s.getItemsStatus);
  const saleItemsData = useCrmStore(s => s.saleItemsData);

  const getAllItemGroups = useCrmStore(s => s.getAllItemGroups);
  const itemsGroupsData = useCrmStore(s => s.itemsGroupsData);
  const getItemGroupStatus = useCrmStore(s => s.getItemGroupStatus);

  const {
    mutate: getAllCustomers,
    data: allCustomerData,
    isPending: getAllCustomerStatus,
  } = useMutation({
    mutationFn: async payload => {
      const res = await apis.getCustomerList(payload);
      if (res) {
        const tempArr = res?.data?.data?.filter(
          item => item?.ID === invoiceDetails?.CUSTOMER_ID,
        );
        setValue('customerData', tempArr[0]);
      }
      return res.data?.data;
    },
  });

  useEffect(() => {
    if (loginData?.company_id) {
      if (isTeamLeader) {
        const tempArrayStaff = staffListData?.staffs?.filter(
          i => i.ID == customerData?.STAFF_ID,
        );

        setValue('staffToAssign', tempArrayStaff[0]);
      }
      getAllItemGroups({
        VENDOR_ID: loginData?.company_id,
      });
      getAllSaleItems({
        VENDOR_ID: loginData?.company_id,
        length: 200000,
      });
    }
  }, [isTeamLeader, loginData]);
  useEffect(() => {
    if (from === 'Sales') {
      if (invoiceDetails) {
        getAllCustomers({
          VENDOR_ID: loginData?.company_id,
          STAFF_ID: userId,
        });
      }
    }
  }, [invoiceDetails, from]);
  useEffect(() => {
    if (getValues('group')) {
      getAllSaleItems({
        VENDOR_ID: loginData?.company_id,
        length: 200000,
        filter_group: getValues('group')?.ID,
      });
    }
  }, [getValues('group')]);

  useEffect(() => {
    if (invoiceDetails) {
      const newArray = invoiceDetails?.olditems?.map(item => {
        return {
          ID: item?.ITEM_ID,
          DESCRIPTION: item?.TITLE,
          LDESCRIPTION: item?.DESCRIPTION,
          QUANTITY: parseInt(item?.QUANTITY),
          RATE: parseInt(item?.RATE),
          TAX: parseInt(item?.TAX),
          TOTAL: parseInt(item?.TOTAL_AMOUNT),
        };
      });
      setItemArray(newArray);
      setDiscount(
        invoiceDetails?.DISCOUNT_GROUP === 'percentage'
          ? invoiceDetails?.DISCOUNT_PER?.toString()
          : invoiceDetails?.DISCOUNT_VALUE,
      );
      setAdjustment(invoiceDetails?.ADJUSTMENTS);
      setValues(
        invoiceDetails?.DISCOUNT_GROUP === 'fixed' ? 'Fixed' : 'Percent',
      );
      setValue(
        'taxType',
        invoiceDetails?.IGST_AMOUNT == 0 ? 'CGST & SGST' : 'IGST',
      );
      setSelectedTaxType(
        invoiceDetails?.IGST_AMOUNT == 0 ? 'CGST & SGST' : 'IGST',
      );
      setValue('invNum', invoiceDetails?.INVOICE_ID);
      setValue('invoiceDate', invoiceDetails?.INVOICE_DATE);
      setValue('dueDate', invoiceDetails?.DUE_DATE);
      setValue('address', invoiceDetails?.STREET);
      setValue('city', invoiceDetails?.CITY);
      setValue('state', invoiceDetails?.STATE);
      setValue('zipCode', invoiceDetails?.ZIPCODE);
      setValue('email', invoiceDetails?.EMAIL);
      setValue('phone', invoiceDetails?.PHONE);
      setValue('clientNotes', invoiceDetails?.CLIENT_NOTES);
      setValue('terms', invoiceDetails?.TERMS);
    }
  }, [invoiceDetails]);
  const [selectedStaff, setSelectedStaff] = useState([]);
  const [staffDialog, setStaffDialog] = useState(false);
  const toggleStaffDialog = () => setStaffDialog(!staffDialog);

  const [selectedVisitor, setSelectedVisitor] = useState([]);
  const [visitorDialog, setVisitorDialog] = useState(false);
  const toggleVisitorDialog = () => setVisitorDialog(!visitorDialog);

  const [selectedCustomer, setSelectedCustomer] = useState([]);
  const [customerDialog, setCustomerDialog] = useState(false);
  const toggleCustomerDialog = () => setCustomerDialog(!customerDialog);

  const [selectedGroup, setSelectedGroup] = useState([]);
  const [groupDialog, setGroupDialog] = useState(false);
  const toggleGroupDialog = () => setGroupDialog(!groupDialog);

  const [selectedItem, setSelectedItem] = useState([]);
  const [itemDialog, setItemDialog] = useState(false);
  const toggleItemDialog = () => setItemDialog(!itemDialog);

  const [selectedTaxType, setSelectedTaxType] = useState([]);
  const [taxTypeDialog, setTaxTypeDialog] = useState(false);
  const toggleTaxTypeDialog = () => setTaxTypeDialog(!taxTypeDialog);

  const [selectedPaymentMode, setSelectedPaymentMode] = useState([]);
  const [paymentDialog, setPaymentDialog] = useState(false);
  const togglePaymentDialog = () => setPaymentDialog(!paymentDialog);

  const [selectedTax, setSelectedTax] = useState([]);
  const [taxDialog, setTaxDialog] = useState(false);
  const toggleTaxDialog = () => setTaxDialog(!taxDialog);

  const [openProposalDatePicker, setOpenProposalDatePicker] = useState(false);
  const [openTillDatePicker, setOpenTillDatePicker] = useState(false);
  const [itemArray, setItemArray] = useState([]);
  const [subTotal, setSubTotal] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [discountedPrice, setDiscountedPrice] = useState(subTotal);
  const [tax, setTax] = useState(0);
  const [adjustment, setAdjustment] = useState(0);
  const [grossAmount, setGrossAmount] = useState(0);
  const dropData = [
    {label: 'Fixed', value: 'Fixed'},
    {label: 'Percent', value: 'Percent'},
  ];
  const [value, setValues] = useState('Fixed');
  const renderItem = item => {
    return (
      <View style={styles.item}>
        <Text style={styles.textItem}>{item.label}</Text>
      </View>
    );
  };

  const [totalTaxPerCent, setTotalTaxPerCent] = useState(0);

  useEffect(() => {
    let totalAmount = itemArray.reduce((accumulator, currentValue) => {
      return accumulator + parseInt(currentValue.TOTAL);
    }, 0);
    setSubTotal(totalAmount);

    let totalTaxPerCent = itemArray.reduce((accumulator, currentValue) => {
      return accumulator + parseInt(currentValue.TAX);
    }, 0);

    setTotalTaxPerCent(totalTaxPerCent);
    let averagePercent = totalTaxPerCent / itemArray?.length;

    if (value === 'Fixed' && itemArray?.length > 0) {
      setDiscountedPrice(totalAmount - discount);
    } else if (value === 'Percent' && itemArray?.length > 0) {
      setDiscountedPrice(totalAmount - (totalAmount * discount) / 100);
    } else {
      setDiscountedPrice(totalAmount);
    }

    if (discountedPrice && selectedTaxType) {
      setGrossAmount(
        discountedPrice + (discountedPrice * averagePercent) / 100,
      );
      setTax((discountedPrice * averagePercent) / 100);
    } else {
      setTax(0);
      setGrossAmount(discountedPrice);
    }

    if (discountedPrice && selectedTaxType && adjustment) {
      setGrossAmount(
        discountedPrice + (discountedPrice * averagePercent) / 100 - adjustment,
      );
    }

    if (itemArray?.length === 0) {
      setDiscount(null);
    }
  }, [
    itemArray,
    discount,
    value,
    selectedTaxType,
    selectedTax,
    discountedPrice,
    adjustment,
  ]);

  const onAddList = () => {
    const data = getValues();
    let amt = data?.rate * data?.quantity;
    let taxAmt = (amt * data?.tax) / 100;

    const validErrors = AddItemValidation(data);

    if (!validErrors) {
      const newItem = {
        ID: data?.addItem?.ID,
        DESCRIPTION: data?.description,
        LDESCRIPTION: data?.longDescription,
        QUANTITY: data?.quantity,
        RATE: data?.rate,
        TAX: data?.tax === null ? 0 : data?.tax,
        TOTAL: amt,
        TAX_AMOUNT: taxAmt,
        TAX_TYPE: data?.taxType,
      };

      // Append the new item to the existing itemArray
      setItemArray(prevItems => [...prevItems, newItem]);
      showSuccessToast('Item Added To List!');

      setValue('addItem', null);
      setSelectedItem(null);
      setValue('description', null);
      setValue('longDescription', null);
      setValue('quantity', null);
      setValue('rate', null);
      setValue('tax', null);
      setValue('group', null);
    }
  };

  const onDeleteItem = index => {
    setItemArray(prevItems => {
      const newArray = [...prevItems];
      newArray.splice(index, 1); // Remove 1 element at the specified index
      return newArray;
    });
  };
  const [taxPerCentArray, setTaxPerCentArray] = useState([]);
  useEffect(() => {
    setValue('description', selectedItem?.TITLE);
    setValue('longDescription', selectedItem?.DESCRIPTION);
    setValue('rate', selectedItem?.RATE);
    let array = [];
    array.push(selectedItem?.TAX1 ?? '0');
    setTaxPerCentArray(array);
  }, [selectedItem]);

  const editInvoice = useCrmStore(s => s.editInvoice);
  const editInvoiceStatus = useCrmStore(s => s.editInvoiceStatus);

  const onSubmit = () => {
    const data = getValues();
    const params = {
      VENDOR_ID: loginData?.company_id,
      ID: customerData?.ID,
      INVOICE_ID: data?.invNum,
      INVOICE_DATE: dayjs(data?.invoiceDate).format('YYYY-MM-DDTHH:mm:ss[Z]'),
      CUSTOMER_ID:
        from === 'Customer'
          ? invoiceDetails?.CUSTOMER_ID
          : from === 'Sales'
          ? data?.customerData?.ID
          : null,
      DUE_DATE:
        data?.dueDate && dayjs(data?.dueDate).format('YYYY-MM-DDTHH:mm:ss[Z]'),
      STAFF_ID: isTeamLeader ? data?.staffToAssign?.ID : loginData?.employer_id,
      VISITED_BY: data?.visitedBy?.ID,
      STREET: data?.address,
      CITY: data?.city,
      STATE: data?.state,
      ZIPCODE: data?.zipCode,
      COUNTRY_ID: '1',
      QTY_TYPE: 'Qty',
      STATUS: data?.status?.ID,
      ITEMS: itemArray?.map(item => {
        return {
          ID: item?.ID,
          DESCRIPTION: item?.DESCRIPTION,
          LDESCRIPTION: item?.LDESCRIPTION,
          QUANTITY: item?.QUANTITY,
          RATE: item?.RATE,
          TAX: item?.TAX,
          TOTAL: item?.TOTAL,
        };
      }),
      DISCOUNT_GROUP: value === 'Fixed' ? 'fixed' : 'percentage',
      DISCOUNT: discount,
      ADJUSTMENT: adjustment,
      DISCOUNT_TYPE: 'beforetax',
      gsttypelable: data?.taxType === 'IGST' ? 'igst' : null,
      CLIENT_NOTES: data?.clientNotes,
      TERMS: data?.terms,
      SIMILAR_SHIPPING: '1',
      PAYMENT_METHODS: data?.paymentMode?.ID,
      ADMIN_NOTES: 'lead',
    };

    const validerrors = AddInvoiceValidation(data, itemArray);
    if (!validerrors) {
      editInvoice(params);
    }
  };

  UseStatusCheck({
    status: editInvoiceStatus,
    onSuccess: () => {
      navigation.goBack();
    },
    onError: () => {},
  });

  useEffect(() => {
    const data = getValues();
    if (from === 'Sales') {
      if (data?.customerData) {
        const tempArrayStaff = data?.customerData?.staff
          ?.filter(i => i.selected == 1)
          .map(i => {
            return {...i, ID: i.id, NAME: i.name};
          });
        setValue('staffToAssign', tempArrayStaff[0]);
        setValue('address', data?.customerData?.ADDRESS);
        setValue('city', data?.customerData?.CITY);
        setValue('state', data?.customerData?.STATE);
        setValue('zipCode', data?.customerData?.ZIPCODE);
      }
    }
  }, [getValues('customerData'), from]);

  useEffect(() => {
    if (staffListData) {
      const tempArrayVisitor = staffListData?.staffs?.filter(
        i => i.ID == customerData?.VISITED_BY,
      );

      setValue('visitedBy', tempArrayVisitor[0]);
    }
  }, [staffListData]);

  return (
    <BaseView>
      <Loader
        loading={
          invoiceDetailStatus === STATUS.FETCHING ||
          paymentOptionsStatus === STATUS.FETCHING ||
          getAllCustomerStatus
        }
      />
      <BackButton
        title={'Edit Invoice'}
        iconColor={THEME_COLOR}
        titleColor={THEME_COLOR}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={appStyles.scrollStyle}>
        <View style={styles.fieldSet}>
          <Text
            style={[leadStyles?.labelText, {flex: 1, alignSelf: 'flex-start'}]}
            ta={'left'}>
            Invoice Number
          </Text>
          <Controller
            control={control}
            rules={{
              required: {value: true, message: 'Invoice Number is required*'},
            }}
            render={({field: {onChange, onBlur, value, ref}}) => (
              <>
                {errors?.invNum?.message && (
                  <Text color={ERROR_COLOR} ml={12}>
                    {errors?.invNum?.message}
                  </Text>
                )}
                <CustomInput
                  onBlur={onBlur}
                  ref={ref}
                  onChangeText={onChange}
                  value={value && `INV-${value}`}
                  inputContainerStyle={styles.inputContainerStyle}
                  placeholder="Invoice Number*"
                  label="Invoice Number*"
                  editable={false}
                />
              </>
            )}
            name="invNum"
          />
          {from === 'Customer' ? null : (
            <View style={appStyles.row}>
              <Controller
                control={control}
                rules={{
                  required: {
                    value: from === 'Sales',
                    message: 'Customer is required*',
                  },
                }}
                render={({field: {onChange, onBlur, value, ref}}) => (
                  <TouchableOpacity
                    style={leadStyles.containerStyle}
                    onPress={() => setCustomerDialog(true)}>
                    {errors?.customerData?.message && (
                      <Text color={ERROR_COLOR} ml={12}>
                        {errors?.customerData?.message}
                      </Text>
                    )}
                    <CustomInput
                      onBlur={onBlur}
                      ref={ref}
                      onChangeText={onChange}
                      value={value && `${value?.NAME} - ${value?.PHONE}`}
                      editable={false}
                      placeholder="Customer*"
                      rightIcon={{
                        type: 'ant-design',
                        name: 'down',
                        size: 18,
                      }}
                      inputContainerStyle={leadStyles.inputContainerStyle}
                    />
                  </TouchableOpacity>
                )}
                name="customerData"
                defaultValue=""
              />
            </View>
          )}

          <View style={appStyles.row}>
            {isTeamLeader && (
              <Controller
                control={control}
                rules={{
                  required: {
                    value: isTeamLeader,
                    message: 'Staff is required*',
                  },
                }}
                render={({field: {onChange, onBlur, value, ref}}) => (
                  <TouchableOpacity
                    style={leadStyles.containerStyle}
                    onPress={() => setStaffDialog(true)}>
                    <CustomInput
                      onBlur={onBlur}
                      ref={ref}
                      onChangeText={onChange}
                      value={value?.NAME}
                      placeholder="Staff*"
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
          </View>
          <View style={appStyles.row}>
            <Controller
              control={control}
              rules={{
                required: false,
              }}
              render={({field: {onChange, onBlur, value, ref}}) => (
                <TouchableOpacity
                  style={leadStyles.containerStyle}
                  onPress={() => setVisitorDialog(true)}>
                  <CustomInput
                    onBlur={onBlur}
                    ref={ref}
                    onChangeText={onChange}
                    value={value?.NAME}
                    placeholder="Visited By"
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
              name="visitedBy"
              defaultValue=""
            />
          </View>

          <View style={{...appStyles.row}}>
            <Controller
              control={control}
              rules={{
                required: {value: true, message: 'Payment Mode is required*'},
              }}
              render={({field: {onChange, onBlur, value, ref}}) => (
                <TouchableOpacity
                  style={leadStyles.containerStyle}
                  onPress={() => setPaymentDialog(true)}>
                  {errors?.paymentMode?.message && (
                    <Text color={ERROR_COLOR} ml={12}>
                      {errors?.paymentMode?.message}
                    </Text>
                  )}
                  <CustomInput
                    onBlur={onBlur}
                    ref={ref}
                    onChangeText={onChange}
                    value={value?.TITLE}
                    placeholder="Allowed Payment Modes*"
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
              name="paymentMode"
              defaultValue=""
            />
          </View>

          <View style={appStyles.row}>
            <Controller
              control={control}
              rules={{
                required: {value: true, message: 'Invoice date is required*'},
              }}
              render={({field: {onChange, onBlur, value, ref}}) => (
                <TouchableOpacity
                  style={leadStyles.containerStyle}
                  onPress={() => setOpenProposalDatePicker(true)}>
                  {errors?.invoiceDate?.message && (
                    <Text color={ERROR_COLOR} ml={12}>
                      {errors?.invoiceDate?.message}
                    </Text>
                  )}
                  <CustomInput
                    onBlur={onBlur}
                    ref={ref}
                    onChangeText={onChange}
                    value={value && dayjs(value).format('YYYY-MM-DD')}
                    placeholder="Invoice Date*"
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
              name="invoiceDate"
              defaultValue=""
            />
            <Controller
              control={control}
              rules={{
                required: {value: true, message: 'Due date is required*'},
              }}
              render={({field: {onChange, onBlur, value, ref}}) => (
                <TouchableOpacity
                  style={leadStyles.containerStyle}
                  onPress={() => setOpenTillDatePicker(true)}>
                  {errors?.dueDate?.message && (
                    <Text color={ERROR_COLOR} ml={12}>
                      {errors?.dueDate?.message}
                    </Text>
                  )}
                  <CustomInput
                    onBlur={onBlur}
                    ref={ref}
                    onChangeText={onChange}
                    value={value && dayjs(value).format('YYYY-MM-DD')}
                    editable={false}
                    placeholder={'Due Date'}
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
              name="dueDate"
              defaultValue=""
            />
          </View>
        </View>
        <View style={{height: 20}} />

        <View style={styles.fieldSet}>
          <Controller
            control={control}
            rules={{
              required: false,
            }}
            render={({field: {onChange, onBlur, value, ref}}) => (
              <CustomInput
                onBlur={onBlur}
                ref={ref}
                onChangeText={onChange}
                value={value}
                placeholder="Address"
                label="Address"
                multiline
                numberOfLines={4}
                inputContainerStyle={styles.inputContainerStyle}
                returnKeyType="next"
                onSubmitEditing={() => {
                  setFocus('city');
                }}
              />
            )}
            name="address"
            defaultValue=""
          />
          <View style={appStyles.row}>
            <Controller
              control={control}
              rules={{
                required: false,
              }}
              render={({field: {onChange, onBlur, value, ref}}) => (
                <CustomInput
                  onBlur={onBlur}
                  ref={ref}
                  onChangeText={onChange}
                  value={value}
                  placeholder="City"
                  label="City"
                  inputContainerStyle={styles.inputContainerStyle}
                  containerStyle={styles.containerStyle}
                  returnKeyType="next"
                  onSubmitEditing={() => {
                    setFocus('state');
                  }}
                />
              )}
              name="city"
              defaultValue=""
            />
            <Controller
              control={control}
              rules={{
                required: false,
              }}
              render={({field: {onChange, onBlur, value, ref}}) => (
                <CustomInput
                  onBlur={onBlur}
                  ref={ref}
                  onChangeText={onChange}
                  value={value}
                  placeholder="State"
                  label="State"
                  containerStyle={styles.containerStyle}
                  inputContainerStyle={styles.inputContainerStyle}
                  returnKeyType="next"
                  onSubmitEditing={() => {
                    setFocus('zipCode');
                  }}
                />
              )}
              name="state"
              defaultValue=""
            />
          </View>
          <View style={appStyles.row}>
            <Controller
              control={control}
              rules={{
                required: false,
              }}
              render={({field: {onChange, onBlur, value, ref}}) => (
                <View style={styles.containerStyle}>
                  <CustomInput
                    onBlur={onBlur}
                    ref={ref}
                    onChangeText={onChange}
                    value={value}
                    placeholder="Zipcode"
                    label="Zipcode"
                    keyboardType="numeric"
                    maxLength={6}
                    inputContainerStyle={styles.inputContainerStyle}
                    returnKeyType="next"
                    onSubmitEditing={() => {
                      setFocus('country');
                    }}
                  />
                </View>
              )}
              name="zipCode"
              defaultValue=""
            />
            <Controller
              control={control}
              rules={{
                required: false,
              }}
              render={({field: {onChange, onBlur, value, ref}}) => (
                <View style={styles.containerStyle}>
                  <CustomInput
                    onBlur={onBlur}
                    ref={ref}
                    onChangeText={onChange}
                    value={value}
                    placeholder="Country"
                    label="Country"
                    labelStyle={styles.labelStyle}
                    containerStyle={styles.containerStyle}
                    inputContainerStyle={styles.inputContainerStyle}
                  />
                </View>
              )}
              name="country"
              defaultValue=""
            />
          </View>
        </View>
        <View style={{height: 20}} />
        <Text style={appStyles.title} ml={4} mb={8}>
          Add Items
        </Text>

        <View style={styles.fieldSet}>
          <View style={appStyles.row}>
            <Controller
              control={control}
              rules={{
                required: false,
              }}
              render={({field: {onChange, onBlur, value, ref}}) => (
                <TouchableOpacity
                  style={leadStyles.containerStyle}
                  onPress={() => setGroupDialog(true)}>
                  <CustomInput
                    onBlur={onBlur}
                    ref={ref}
                    onChangeText={onChange}
                    value={value?.TITLE}
                    placeholder="Groups"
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
              name="group"
              defaultValue=""
            />
          </View>
          <View style={appStyles.row}>
            <Controller
              control={control}
              rules={{
                required: false,
              }}
              render={({field: {onChange, onBlur, value, ref}}) => (
                <TouchableOpacity
                  style={leadStyles.containerStyle}
                  onPress={() => setItemDialog(true)}>
                  <CustomInput
                    onBlur={onBlur}
                    ref={ref}
                    onChangeText={onChange}
                    value={value?.TITLE}
                    editable={false}
                    placeholder="Add Item"
                    rightIcon={{
                      type: 'ant-design',
                      name: 'down',
                      size: 18,
                    }}
                    inputContainerStyle={leadStyles.inputContainerStyle}
                  />
                </TouchableOpacity>
              )}
              name="addItem"
              defaultValue=""
            />
          </View>

          <View style={appStyles.row}>
            <Controller
              control={control}
              rules={{
                required: false,
              }}
              render={({field: {onChange, onBlur, value, ref}}) => (
                <TouchableOpacity
                  style={leadStyles.containerStyle}
                  onPress={() => setTaxTypeDialog(true)}>
                  <CustomInput
                    onBlur={onBlur}
                    ref={ref}
                    onChangeText={onChange}
                    value={value}
                    editable={false}
                    placeholder="Tax type"
                    rightIcon={{
                      type: 'ant-design',
                      name: 'down',
                      size: 18,
                    }}
                    inputContainerStyle={leadStyles.inputContainerStyle}
                  />
                </TouchableOpacity>
              )}
              name="taxType"
              defaultValue=""
            />
          </View>
        </View>
        <View style={{height: 20}} />

        <View style={styles.fieldSet}>
          <Controller
            control={control}
            rules={{
              required: false,
            }}
            render={({field: {onChange, onBlur, value, ref}}) => (
              <CustomInput
                onBlur={onBlur}
                ref={ref}
                onChangeText={onChange}
                value={value && value}
                placeholder="Description"
                label="Description"
                inputContainerStyle={styles.inputContainerStyle}
                returnKeyType="next"
                onSubmitEditing={() => {
                  setFocus('longDescription');
                }}
              />
            )}
            name="description"
            defaultValue=""
          />
          <Controller
            control={control}
            rules={{
              required: false,
            }}
            render={({field: {onChange, onBlur, value, ref}}) => (
              <CustomInput
                onBlur={onBlur}
                ref={ref}
                onChangeText={onChange}
                value={value && value}
                placeholder="Long Description"
                label="Long Description"
                inputContainerStyle={styles.inputContainerStyle}
                multiline
                numberOfLines={4}
                returnKeyType="next"
                onSubmitEditing={() => {
                  setFocus('quantity');
                }}
              />
            )}
            name="longDescription"
            defaultValue=""
          />
          <View style={appStyles.row}>
            <Controller
              control={control}
              rules={{
                required: false,
              }}
              render={({field: {onChange, onBlur, value, ref}}) => (
                <CustomInput
                  onBlur={onBlur}
                  ref={ref}
                  onChangeText={onChange}
                  value={value}
                  placeholder="Quantity"
                  keyboardType="numeric"
                  label="Quantity"
                  inputContainerStyle={styles.inputContainerStyle}
                  containerStyle={styles.containerStyle}
                  returnKeyType="next"
                  onSubmitEditing={() => {
                    setFocus('rate');
                  }}
                />
              )}
              name="quantity"
              defaultValue=""
            />
            <Controller
              control={control}
              rules={{
                required: false,
              }}
              render={({field: {onChange, onBlur, value, ref}}) => (
                <CustomInput
                  onBlur={onBlur}
                  ref={ref}
                  onChangeText={onChange}
                  value={value}
                  placeholder="Rate"
                  label="Rate"
                  keyboardType="numeric"
                  containerStyle={styles.containerStyle}
                  inputContainerStyle={styles.inputContainerStyle}
                />
              )}
              name="rate"
              defaultValue=""
            />
          </View>
          <View style={appStyles.row}>
            <Controller
              control={control}
              rules={{
                required: false,
              }}
              render={({field: {onChange, onBlur, value, ref}}) => (
                <TouchableOpacity
                  style={leadStyles.containerStyle}
                  disabled={!getValues('addItem')}
                  onPress={() => setTaxDialog(true)}>
                  <CustomInput
                    onBlur={onBlur}
                    ref={ref}
                    onChangeText={onChange}
                    value={value}
                    editable={false}
                    placeholder="Tax"
                    rightIcon={{
                      type: 'ant-design',
                      name: 'down',
                      size: 18,
                    }}
                    inputContainerStyle={leadStyles.inputContainerStyle}
                  />
                </TouchableOpacity>
              )}
              name="tax"
              defaultValue=""
            />
          </View>
        </View>
        <View style={{height: 20}} />
        <CustomButton
          title={'Add to list'}
          onPress={onAddList}
          containerStyle={{alignSelf: 'center'}}
          buttonStyle={{backgroundColor: THEME_COLOR}}
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={[styles.table, {borderColor: THEME_COLOR}]}>
            <View style={styles.row}>
              <Text
                style={[
                  styles.headerCell,
                  {
                    width: 50,
                  },
                ]}>
                #
              </Text>
              <Text
                style={[
                  styles.headerCell,
                  {
                    width: 150,
                  },
                ]}>
                Description
              </Text>
              <Text
                style={[
                  styles.headerCell,
                  {
                    width: 150,
                  },
                ]}>
                Full Description
              </Text>
              <Text style={styles.headerCell}>Qty</Text>
              <Text style={styles.headerCell}>Rate</Text>
              <Text style={styles.headerCell}>Tax %</Text>
              <Text style={styles.headerCell}>Amount</Text>
              <Text style={styles.headerCell}>Delete</Text>
            </View>
            {itemArray?.length === 0 ? (
              <Text fs={25} ml={15}>
                No Items yet
              </Text>
            ) : null}

            {itemArray?.map((item, index) => (
              <View style={styles.row} key={Math.random()}>
                <Text
                  style={[
                    styles.cell,
                    {
                      width: 50,
                    },
                  ]}>
                  {index + 1}
                </Text>
                <Text
                  style={[
                    styles.cell,
                    {
                      width: 150,
                    },
                  ]}>
                  {item?.DESCRIPTION}
                </Text>
                <Text
                  style={[
                    styles.cell,
                    {
                      width: 150,
                    },
                  ]}>
                  {item?.LDESCRIPTION}
                </Text>
                <Text style={styles.cell}>{item?.QUANTITY}</Text>
                <Text style={styles.cell}>₹{item?.RATE}</Text>
                <Text style={styles.cell}>{item?.TAX}</Text>
                <Text style={styles.cell}>₹{item?.TOTAL}</Text>
                <Text style={styles.cell} onPress={() => onDeleteItem(index)}>
                  <Icon name="delete" color="#ff4500" />
                </Text>
              </View>
            ))}
          </View>
        </ScrollView>
        <View
          style={{
            ...appStyles.rowSpread,
            borderWidth: 1,
            borderColor: GRAY_COLOR,
            borderRadius: 12,
            flex: 1,
            marginVertical: 25,
            marginHorizontal: 11,
          }}>
          <TextInput
            value={discount}
            editable={itemArray?.length === 0 ? false : true}
            onChangeText={txt => setDiscount(txt)}
            placeholder="Discount"
            placeholderTextColor={GRAY_COLOR}
            multiline
            keyboardType="numeric"
            style={{
              backgroundColor: WHITE,
              borderTopLeftRadius: 12,
              borderBottomLeftRadius: 12,
              paddingHorizontal: 20,
              fontFamily: PRIMARY_REGULAR,
              width: '60%',
              color: BLACK,
            }}
          />
          <Dropdown
            style={styles.dropdown}
            placeholderStyle={styles.placeholderStyle}
            selectedTextStyle={styles.selectedTextStyle}
            data={dropData}
            maxHeight={200}
            labelField="label"
            valueField="value"
            placeholder="Type"
            value={value}
            onChange={item => {
              setValues(item.value);
            }}
            renderItem={renderItem}
            renderRightIcon={() => (
              <Icon
                size={22}
                name="chevron-down"
                color={TEXT_COLOR_SECONDARY}
                type="ionicon"
              />
            )}
          />
        </View>
        <CustomInput
          value={adjustment}
          onChangeText={txt => {
            setAdjustment(txt);
          }}
          inputContainerStyle={styles.inputContainerStyle}
          placeholder="Adjustment"
          label="Adjustment"
          keyboardType="numeric"
        />

        <View
          style={{
            flex: 1,
            paddingHorizontal: 16,
            alignItems: 'flex-end',
            marginBottom: 20,
          }}>
          <View style={styles.invoiceView}>
            <Text ff={PRIMARY_BOLD} ta={'left'} fs={16} color={THEME_COLOR}>
              Sub Total:
            </Text>
            <Text ta={'right'}>₹{subTotal}</Text>
          </View>
          <View style={styles.invoiceView}>
            <Text ff={PRIMARY_BOLD} ta={'left'} fs={16} color={THEME_COLOR}>
              Discount:
            </Text>
            <Text ta={'right'}>-₹{subTotal - discountedPrice}</Text>
          </View>
          <View style={styles.invoiceView}>
            <Text ff={PRIMARY_BOLD} ta={'left'} fs={16} color={THEME_COLOR}>
              Discounted Price:
            </Text>
            <Text ta={'right'}>₹{discountedPrice}</Text>
          </View>
          {totalTaxPerCent > 0 && (
            <>
              <View style={styles.invoiceView}>
                <Text ff={PRIMARY_BOLD} ta={'left'} fs={16} color={THEME_COLOR}>
                  SGST:
                </Text>
                <Text ta={'right'}>
                  +₹
                  {(selectedTaxType === 'IGST'
                    ? 0
                    : parseFloat(tax).toFixed(2)) / 2}
                </Text>
              </View>
              <View style={styles.invoiceView}>
                <Text ff={PRIMARY_BOLD} ta={'left'} fs={16} color={THEME_COLOR}>
                  CGST:
                </Text>
                <Text ta={'right'}>
                  +₹
                  {(selectedTaxType === 'IGST'
                    ? 0
                    : parseFloat(tax).toFixed(2)) / 2}
                </Text>
              </View>
              <View style={styles.invoiceView}>
                <Text ff={PRIMARY_BOLD} ta={'left'} fs={16} color={THEME_COLOR}>
                  IGST:
                </Text>
                <Text ta={'right'}>
                  +₹
                  {selectedTaxType === 'CGST & SGST'
                    ? 0
                    : parseFloat(tax).toFixed(2)}
                </Text>
              </View>
            </>
          )}

          <View style={styles.invoiceView}>
            <Text ff={PRIMARY_BOLD} ta={'left'} fs={16} color={THEME_COLOR}>
              Adjustment:
            </Text>
            <Text ta={'right'}>-₹{adjustment ? adjustment : '0'}</Text>
          </View>
          <View style={styles.invoiceView}>
            <Text ff={PRIMARY_BOLD} ta={'left'} fs={16} color={THEME_COLOR}>
              Gross Total:
            </Text>
            <Text ta={'right'}>₹{grossAmount}</Text>
          </View>
        </View>
        <Controller
          control={control}
          rules={{
            required: false,
          }}
          render={({field: {onChange, onBlur, value, ref}}) => (
            <CustomInput
              onBlur={onBlur}
              ref={ref}
              onChangeText={onChange}
              value={value && value}
              placeholder="Client Notes"
              label="Client Notes"
              inputContainerStyle={styles.inputContainerStyle}
              multiline
              numberOfLines={4}
            />
          )}
          name="clientNotes"
          defaultValue=""
        />
        <Controller
          control={control}
          rules={{
            required: false,
          }}
          render={({field: {onChange, onBlur, value, ref}}) => (
            <CustomInput
              onBlur={onBlur}
              ref={ref}
              onChangeText={onChange}
              value={value && value}
              placeholder="Terms"
              label="Terms"
              inputContainerStyle={styles.inputContainerStyle}
              multiline
              numberOfLines={4}
            />
          )}
          name="terms"
          defaultValue=""
        />
        <CustomButton
          title="Submit"
          onPress={handleSubmit(onSubmit)}
          buttonStyle={{backgroundColor: THEME_COLOR}}
          loading={editInvoiceStatus === STATUS.FETCHING}
        />

        <DateTimePickerModal
          isVisible={openProposalDatePicker}
          mode="date"
          onConfirm={res => {
            setOpenProposalDatePicker(false);
            setValue('invoiceDate', res);
            setDateChange(!dateChange);
          }}
          onCancel={() => {
            setOpenProposalDatePicker(false);
          }}
          is24Hour={true}
          timePickerModeAndroid="clock"
        />

        <DateTimePickerModal
          isVisible={openTillDatePicker}
          mode="date"
          onConfirm={res => {
            setOpenTillDatePicker(false);
            setValue('dueDate', res);
          }}
          onCancel={() => {
            setOpenTillDatePicker(false);
          }}
          is24Hour={true}
          timePickerModeAndroid="clock"
        />

        <CustomerSelectDialog
          visible={customerDialog}
          toggle={toggleCustomerDialog}
          data={allCustomerData}
          setValue={setValue}
          setSelectedValue={setSelectedCustomer}
        />
        <StaffSelectDialog
          visible={staffDialog}
          toggle={toggleStaffDialog}
          data={staffListData?.staffs}
          setValue={setValue}
          setSelectedValue={setSelectedStaff}
        />
        <VisitorSelectDialog
          visible={visitorDialog}
          toggle={toggleVisitorDialog}
          data={staffListData?.staffs}
          setValue={setValue}
          setSelectedValue={setSelectedVisitor}
        />
        <PaymentModeSelectDialog
          visible={paymentDialog}
          toggle={togglePaymentDialog}
          data={allPaymentOptions}
          setValue={setValue}
          setSelectedValue={setSelectedPaymentMode}
        />
        <GroupSelectDialog
          visible={groupDialog}
          toggle={toggleGroupDialog}
          data={itemsGroupsData}
          setValue={setValue}
          setSelectedValue={setSelectedGroup}
        />
        <ItemSelectDialog
          visible={itemDialog}
          toggle={toggleItemDialog}
          data={saleItemsData}
          setValue={setValue}
          setSelectedValue={setSelectedItem}
        />
        <TaxTypeSelectDialog
          visible={taxTypeDialog}
          toggle={toggleTaxTypeDialog}
          data={TaxData}
          setValue={setValue}
          setSelectedValue={setSelectedTaxType}
        />
        <TaxSelectDialog
          visible={taxDialog}
          toggle={toggleTaxDialog}
          data={taxPerCentArray}
          setValue={setValue}
          setSelectedValue={setSelectedTax}
        />
      </ScrollView>
    </BaseView>
  );
};

const styles = StyleSheet.create({
  inputContainerStyle: {
    borderWidth: 1,
  },
  containerStyle: {
    flex: 1,
  },
  invoiceView: {
    ...appStyles.rowSpread,
    width: '100%',
    marginVertical: 4,
    borderBottomWidth: 1,
    borderColor: GRAY_COLOR,
  },

  table: {
    borderWidth: 1,
    marginBottom: 10,
    marginTop: 30,
    marginLeft: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  cell: {
    flex: 1,
    padding: 4,
    borderWidth: 1,
    width: 100,
    height: '100%',
    textAlign: 'center',
    verticalAlign: 'middle',
    fontSize: 14,
    color: THEME_COLOR,
    borderColor: THEME_COLOR,
    backgroundColor: TERTIARY,
  },
  headerCell: {
    flex: 1,
    padding: 6,
    borderWidth: 1,
    width: 100,
    textAlign: 'center',
    fontSize: 16,
    backgroundColor: SECONDARY,
    color: THEME_COLOR,
    borderColor: THEME_COLOR,
  },
  dropdown: {
    width: '40%',
    height: '100%',
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
    paddingRight: 15,
  },
  item: {
    paddingLeft: 10,
    backgroundColor: '#fff',
  },
  textItem: {
    fontSize: 15,
    color: '#000',
    paddingVertical: 6,
  },
  placeholderStyle: {
    fontSize: 15,
    color: 'gray',
    marginLeft: 10,
  },
  selectedTextStyle: {
    fontSize: 14,
    color: '#000',
    marginLeft: 10,
  },
  fieldSet: {
    ...appStyles.shadow,
    padding: 8,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: WHITE,
    paddingBottom: 0,
    paddingTop: 16,
  },
});
export default EditInvoiceScreen;
