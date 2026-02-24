/* eslint-disable react-hooks/exhaustive-deps */
import React, {useEffect, useState} from 'react';
import {Controller, useForm} from 'react-hook-form';
import {StyleSheet, View, ScrollView, TouchableOpacity} from 'react-native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import {Icon} from '@rneui/themed';
import dayjs from 'dayjs';
import BaseView from '../../../../components/baseView';
import BackButton from '../../../../components/backButton';
import CustomInput from '../../../../components/customInput';
import CustomButton from '../../../../components/customButton';
import {
  CustomerSelectDialog,
  GroupSelectDialog,
  ItemSelectDialog,
  LeadSelectDialog,
  RelatedToData,
  RelatedToSelectDialog,
  ShowAsSelectDialog,
  ShowasData,
  SourceSelectDialog,
  StaffSelectDialog,
  StatusSelectDialog,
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
  appStyles,
  THEME_COLOR,
  SECONDARY,
  TERTIARY,
  PRIMARY_BOLD,
  ERROR_COLOR,
} from '../../../../theme';
import {SourceData} from '../Projects/addProject';
import {leadStyles} from './myLeads';
import Text from '../../../../components/customText';
import {Dropdown} from 'react-native-element-dropdown';
import {TextInput} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import {useCrmStore} from '../../../../store/useCrmStore';
import Loader from '../../../../components/loader';
import {STATUS} from '../../../../constants';
import UseStatusCheck from '../../../../constants/UseStatusCheck';
import {showSuccessToast} from '../../../../utils/ToastManager';
import {AddItemValidation, AddProposalValidation} from '../../../../Validation';
import {useAppStore} from '../../../../store/useAppStore';
import {useMutation} from '@tanstack/react-query';
import {apis} from '../../../../service/api';

const EditProposalScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const userId = useAppStore(s => s.userId);
  const isTeamLeader = useAppStore(s => s.isTeamLeader);
  const vendorId = useAppStore(s => s.vendorId);
  const {from, customerData, staffListData} = route.params;
  const getProposalDetail = useCrmStore(s => s.getProposalDetail);
  const proposalDetailStatus = useCrmStore(s => s.proposalDetailStatus);
  const proposalsDetails = useCrmStore(s => s.proposalsDetails);
  const getProposalStatusList = useCrmStore(s => s.getProposalStatusList);
  const proposalStatusListData = useCrmStore(s => s.proposalStatusListData);
  const proposalStatusListStatus = useCrmStore(s => s.proposalStatusListStatus);

  const [ProposalData] = useState({
    staffToAssign: null,
    visitedBy: null,
    relatedTo: null,
    status: null,
    leadData: null,
    customerData: null,
    subject: null,
    proposalDate: null,
    tillDate: null,
    proposalTo: null,
    address: null,
    city: null,
    state: null,
    zipCode: null,
    country: 'India',
    email: null,
    phone: null,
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
  useEffect(() => {
    if (vendorId && customerData) {
      getProposalDetail({
        VENDOR_ID: vendorId,
        ID: customerData?.ID,
      });
    }
  }, [vendorId, customerData]);

  useEffect(() => {
    if (proposalsDetails && vendorId) {
      getProposalStatusList({
        VENDOR_ID: vendorId,
      }).then(res => {
        if (res) {
          const tempArr = res?.data?.data?.filter(
            item => item?.ID == proposalsDetails?.STATUS,
          );
          setValue('status', tempArr[0]);
        }
      });
    }
  }, [proposalsDetails, vendorId]);

  const getAllSaleItems = useCrmStore(s => s.getAllSaleItems);
  const getItemsStatus = useCrmStore(s => s.getItemsStatus);
  const saleItemsData = useCrmStore(s => s.saleItemsData);
  const getAllItemGroups = useCrmStore(s => s.getAllItemGroups);
  const itemsGroupsData = useCrmStore(s => s.itemsGroupsData);
  const getItemGroupStatus = useCrmStore(s => s.getItemGroupStatus);

  const {
    mutate: getAllLeads,
    data: allLeadData,
    isPending: getAllLeadStatus,
  } = useMutation({
    mutationFn: async payload => {
      const res = await apis.getLeadList(payload);
      if (res) {
        const tempArr = res?.data?.data?.filter(
          item => item?.ID == proposalsDetails?.RELATED_ID,
        );
        setValue('leadData', tempArr[0]);
      }
      return res.data?.data;
    },
  });

  const {
    mutate: getAllCustomers,
    data: allCustomerData,
    isPending: getAllCustomerStatus,
  } = useMutation({
    mutationFn: async payload => {
      const res = await apis.getCustomerList(payload);
      if (res) {
        const tempArr = res?.data?.data?.filter(
          item => item?.ID == proposalsDetails?.RELATED_ID,
        );
        setValue('customerData', tempArr[0]);
      }
      return res.data?.data;
    },
  });

  useEffect(() => {
    if (vendorId) {
      if (isTeamLeader) {
        const tempArrayStaff = staffListData?.staffs?.filter(
          i => i.ID == customerData?.STAFF_ID,
        );

        setValue('staffToAssign', tempArrayStaff[0]);
      }
      const tempArrayVisitor = staffListData?.staffs?.filter(
        i => i.ID == customerData?.VISITED_BY,
      );

      setValue('visitedBy', tempArrayVisitor[0]);
      getAllItemGroups({
        VENDOR_ID: vendorId,
      });
      getAllSaleItems({
        VENDOR_ID: vendorId,
        length: 200000,
      });
    }
  }, [isTeamLeader, vendorId]);

  useEffect(() => {
    const relatedTo = getValues('relatedTo');
    if (from === 'Sales') {
      if (proposalsDetails && relatedTo) {
        if (relatedTo === 'customer') {
          getAllCustomers({
            VENDOR_ID: vendorId,
            STAFF_ID: userId,
          });
        } else if (relatedTo === 'lead') {
          getAllLeads({
            VENDOR_ID: vendorId,
            STAFF_ID: userId,
          });
        }
      }
    }
  }, [proposalsDetails, getValues('relatedTo'), from]);

  useEffect(() => {
    if (getValues('group')) {
      getAllSaleItems({
        VENDOR_ID: vendorId,
        length: 200000,
        filter_group: getValues('group')?.ID,
      });
    }
  }, [getValues('group')]);
  const [selectedStaff, setSelectedStaff] = useState([]);
  const [staffDialog, setStaffDialog] = useState(false);
  const toggleStaffDialog = () => setStaffDialog(!staffDialog);

  const [selectedVisitor, setSelectedVisitor] = useState([]);
  const [visitorDialog, setVisitorDialog] = useState(false);
  const toggleVisitorDialog = () => setVisitorDialog(!visitorDialog);

  const [selectedSource, setSelectedSource] = useState([]);
  const [sourceDialog, setSourceDialog] = useState(false);
  const toggleSourceDialog = () => setSourceDialog(!sourceDialog);

  const [selectedStatus, setSelectedStatus] = useState([]);
  const [statusDialog, setStatusDialog] = useState(false);
  const toggleStatusDialog = () => setStatusDialog(!statusDialog);
  const [selectedRelatedTo, setSelectedRelatedTo] = useState([]);
  const [relatedToDialog, setRelatedToDialog] = useState(false);
  const toggleRelatedToDialog = () => setRelatedToDialog(!relatedToDialog);
  const [selectedLead, setSelectedLead] = useState([]);
  const [leadDialog, setLeadDialog] = useState(false);
  const toggleLeadDialog = () => setLeadDialog(!leadDialog);
  const [selectedCustomer, setSelectedCustomer] = useState([]);
  const [customerDialog, setCustomerDialog] = useState(false);
  const toggleCustomerDialog = () => setCustomerDialog(!customerDialog);
  const [selectedGroup, setSelectedGroup] = useState([]);
  const [groupDialog, setGroupDialog] = useState(false);
  const toggleGroupDialog = () => setGroupDialog(!groupDialog);
  const [selectedItem, setSelectedItem] = useState([]);
  const [itemDialog, setItemDialog] = useState(false);
  const toggleItemDialog = () => setItemDialog(!itemDialog);
  const [selectedShowAs, setSelectedShowAs] = useState([]);
  const [showAsDialog, setShowAsDialog] = useState(false);
  const toggleShowAsDialog = () => setShowAsDialog(!showAsDialog);
  const [selectedTaxType, setSelectedTaxType] = useState([]);
  const [taxTypeDialog, setTaxTypeDialog] = useState(false);
  const toggleTaxTypeDialog = () => setTaxTypeDialog(!taxTypeDialog);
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
  const [value, setValues] = useState(
    proposalsDetails?.DISCOUNT_GROUP === 'fixed' ? 'Fixed' : 'Percent',
  );
  const renderItem = item => {
    return (
      <View style={styles.item}>
        <Text style={styles.textItem}>{item.label}</Text>
      </View>
    );
  };

  useEffect(() => {
    if (proposalsDetails) {
      const newArray = proposalsDetails?.olditems?.map(item => {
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
        proposalsDetails?.DISCOUNT_GROUP === 'percentage'
          ? proposalsDetails?.DISCOUNT_PER?.toString()
          : proposalsDetails?.DISCOUNT_VALUE,
      );
      setAdjustment(proposalsDetails?.ADJUSTMENTS);
      setValues(
        proposalsDetails?.DISCOUNT_GROUP === 'fixed' ? 'Fixed' : 'Percent',
      );
      setValue(
        'taxType',
        proposalsDetails?.IGST_AMOUNT == 0 ? 'CGST & SGST' : 'IGST',
      );
      setSelectedTaxType(
        proposalsDetails?.IGST_AMOUNT == 0 ? 'CGST & SGST' : 'IGST',
      );
      setValue('subject', proposalsDetails?.SUBJECT);
      setValue('proposalDate', proposalsDetails?.DATE_ADDED);
      setValue('tillDate', proposalsDetails?.OPEN_TILL);
      setValue(
        'relatedTo',
        from === 'Sales' ? proposalsDetails?.RELATED_TO : null,
      );
      setValue('proposalTo', proposalsDetails?.PURPOSAL_TO);
      setValue('address', proposalsDetails?.ADDRESS);
      setValue('city', proposalsDetails?.CITY);
      setValue('state', proposalsDetails?.STATE);
      setValue('zipCode', proposalsDetails?.ZIPCODE);
      setValue('email', proposalsDetails?.EMAIL);
      setValue('phone', proposalsDetails?.PHONE);
      setValue('clientNotes', proposalsDetails?.CLIENT_NOTES);
      setValue('terms', proposalsDetails?.TERMS);
    }
  }, [proposalsDetails]);
  useEffect(() => {
    let totalAmount = itemArray.reduce((accumulator, currentValue) => {
      return accumulator + parseInt(currentValue.TOTAL);
    }, 0);
    setSubTotal(totalAmount);

    let totalTaxPerCent = itemArray.reduce((accumulator, currentValue) => {
      return accumulator + parseInt(currentValue.TAX);
    }, 0);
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
  const editProposal = useCrmStore(s => s.editProposal);
  const editProposalStatus = useCrmStore(s => s.editProposalStatus);
  const onSubmit = () => {
    const data = getValues();
    const params = {
      ID: customerData?.ID,
      VENDOR_ID: vendorId,
      SUBJECT: data?.subject,
      RELATED_TO:
        from === 'Lead'
          ? 'lead'
          : from === 'Customer'
          ? 'customer'
          : data?.relatedTo,
      PURPOSAL_DATE: data?.proposalDate,
      PURPOSAL_TO: data?.proposalTo,
      EMAIL: data?.email,
      LEAD_ID:
        from === 'Lead'
          ? proposalsDetails?.RELATED_ID
          : from === 'Sales' && data?.relatedTo === 'lead'
          ? data?.leadData?.ID
          : null,
      CUSTOMER_ID:
        from === 'Customer'
          ? proposalsDetails?.RELATED_ID
          : from === 'Sales' && data?.relatedTo === 'customer'
          ? data?.customerData?.ID
          : null,
      OPEN_TILL: data?.tillDate,
      ASSIGNED_STAFF_ID: isTeamLeader ? data?.staffToAssign?.ID : userId,
      VISITED_BY: data?.visitedBy?.ID,
      ADDRESS: data?.address,
      CITY: data?.city,
      STATE: data?.state,
      ZIPCODE: data?.zipCode,
      COUNTRY: data?.country,
      PHONE: data?.phone,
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
      nettax: itemArray?.map(item => item?.TAX_AMOUNT),
      gsttypelable: data?.taxType === 'IGST' ? 'igst' : null,
      CLIENT_NOTES: data?.clientNotes,
      TERMS: data?.terms,
    };
    const validerrors = AddProposalValidation(data, itemArray);
    if (!validerrors) {
      editProposal(params);
    }
  };
  UseStatusCheck({
    status: editProposalStatus,
    onSuccess: () => {
      navigation.goBack();
    },
    onError: () => {},
  });

  useEffect(() => {
    const data = getValues();
    const relatedTo = getValues('relatedTo');

    if (from === 'Sales') {
      if (relatedTo === 'lead') {
        if (data?.leadData) {
          const tempArrayStaff = data?.leadData?.staff
            ?.filter(i => i.selected == 1)
            .map(i => {
              return {...i, ID: i.id, NAME: i.name};
            });
          setValue('staffToAssign', tempArrayStaff[0]);
          setValue('proposalTo', data?.leadData?.NAME);
          setValue('address', data?.leadData?.ADDRESS);
          setValue('city', data?.leadData?.CITY);
          setValue('state', data?.leadData?.STATE);
          setValue('zipCode', data?.leadData?.ZIPCODE);
          setValue('email', data?.leadData?.EMAIL);
          setValue('phone', data?.leadData?.PHONE);
        }
      } else if (relatedTo === 'customer') {
        if (data?.customerData) {
          const tempArrayStaff = data?.customerData?.staff
            ?.filter(i => i.selected == 1)
            .map(i => {
              return {...i, ID: i.id, NAME: i.name};
            });
          setValue('staffToAssign', tempArrayStaff[0]);
          setValue('proposalTo', data?.customerData?.NAME);
          setValue('address', data?.customerData?.ADDRESS);
          setValue('city', data?.customerData?.CITY);
          setValue('state', data?.customerData?.STATE);
          setValue('zipCode', data?.customerData?.ZIPCODE);
          setValue('email', data?.customerData?.EMAIL);
          setValue('phone', data?.customerData?.PHONE);
        }
      }
    }
  }, [
    getValues('relatedTo'),
    getValues('leadData'),
    getValues('customerData'),
    from,
  ]);

  return (
    <BaseView>
      <Loader
        loading={
          proposalDetailStatus === STATUS.FETCHING ||
          proposalStatusListStatus === STATUS.FETCHING ||
          getAllCustomerStatus === STATUS.FETCHING ||
          getAllLeadStatus === STATUS.FETCHING
        }
      />
      <BackButton
        title={'Edit Proposal'}
        iconColor={THEME_COLOR}
        titleColor={THEME_COLOR}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={appStyles.scrollStyle}>
        <View style={styles.fieldSet}>
          <Controller
            control={control}
            rules={{
              required: {value: true, message: 'Subject is required*'},
            }}
            render={({field: {onChange, onBlur, value, ref}}) => (
              <>
                {errors?.subject?.message && (
                  <Text color={ERROR_COLOR} ml={12}>
                    {errors?.subject?.message}
                  </Text>
                )}
                <CustomInput
                  ref={ref}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  inputContainerStyle={styles.inputContainerStyle}
                  placeholder="Subject*"
                  label="Subject*"
                />
              </>
            )}
            name="subject"
          />
          {from === 'Lead' || from === 'Customer' ? null : (
            <>
              <View style={appStyles.row}>
                <Controller
                  control={control}
                  rules={{
                    required: {
                      value: from === 'Sales',
                      message: 'Related to is required*',
                    },
                  }}
                  render={({field: {onChange, onBlur, value, ref}}) => (
                    <TouchableOpacity
                      style={leadStyles.containerStyle}
                      onPress={() => setRelatedToDialog(true)}>
                      <CustomInput
                        onBlur={onBlur}
                        ref={ref}
                        onChangeText={onChange}
                        value={value}
                        placeholder="Related To*"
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
                  name="relatedTo"
                  defaultValue=""
                />
              </View>

              <View style={appStyles.row}>
                {getValues('relatedTo') === 'customer' ? (
                  <Controller
                    control={control}
                    rules={{
                      required: {
                        value:
                          from === 'Sales' &&
                          getValues('relatedTo') === 'customer',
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
                          placeholder={'Customer*'}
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
                ) : (
                  <Controller
                    control={control}
                    rules={{
                      required: {
                        value:
                          from === 'Sales' && getValues('relatedTo') === 'lead',
                        message: 'Lead is required*',
                      },
                    }}
                    render={({field: {onChange, onBlur, value, ref}}) => (
                      <TouchableOpacity
                        style={leadStyles.containerStyle}
                        onPress={() => setLeadDialog(true)}>
                        {errors?.leadData?.message && (
                          <Text color={ERROR_COLOR} ml={12}>
                            {errors?.leadData?.message}
                          </Text>
                        )}
                        <CustomInput
                          onBlur={onBlur}
                          ref={ref}
                          onChangeText={onChange}
                          value={value && `${value?.NAME} - ${value?.PHONE}`}
                          editable={false}
                          placeholder={'Lead*'}
                          rightIcon={{
                            type: 'ant-design',
                            name: 'down',
                            size: 18,
                          }}
                          inputContainerStyle={leadStyles.inputContainerStyle}
                        />
                      </TouchableOpacity>
                    )}
                    name="leadData"
                    defaultValue=""
                  />
                )}
              </View>
            </>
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
                    {errors?.staffToAssign?.message && (
                      <Text color={ERROR_COLOR} ml={12}>
                        {errors?.staffToAssign?.message}
                      </Text>
                    )}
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

            <Controller
              control={control}
              rules={{
                required: false,
              }}
              render={({field: {onChange, onBlur, value, ref}}) => (
                <TouchableOpacity
                  style={leadStyles.containerStyle}
                  onPress={() => setStatusDialog(true)}>
                  <CustomInput
                    onBlur={onBlur}
                    ref={ref}
                    onChangeText={onChange}
                    value={value?.TITLE}
                    editable={false}
                    placeholder={'Status'}
                    rightIcon={{
                      type: 'ant-design',
                      name: 'down',
                      size: 18,
                    }}
                    inputContainerStyle={leadStyles.inputContainerStyle}
                  />
                </TouchableOpacity>
              )}
              name="status"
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
          <View style={appStyles.row}>
            <Controller
              control={control}
              rules={{
                required: {
                  value: true,
                  message: 'Proposal Date is required*',
                },
              }}
              render={({field: {onChange, onBlur, value, ref}}) => (
                <TouchableOpacity
                  style={leadStyles.containerStyle}
                  onPress={() => setOpenProposalDatePicker(true)}>
                  {errors?.proposalDate?.message && (
                    <Text color={ERROR_COLOR} ml={12}>
                      {errors?.proposalDate?.message}
                    </Text>
                  )}
                  <CustomInput
                    onBlur={onBlur}
                    ref={ref}
                    onChangeText={onChange}
                    value={value && dayjs(value).format('YYYY-MM-DD')}
                    placeholder="Proposal Date*"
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
              name="proposalDate"
              defaultValue=""
            />
            <Controller
              control={control}
              rules={{
                required: false,
              }}
              render={({field: {onChange, onBlur, value, ref}}) => (
                <TouchableOpacity
                  style={leadStyles.containerStyle}
                  onPress={() => setOpenTillDatePicker(true)}>
                  <CustomInput
                    onBlur={onBlur}
                    ref={ref}
                    onChangeText={onChange}
                    value={value && dayjs(value).format('YYYY-MM-DD')}
                    editable={false}
                    placeholder={'Till Date'}
                    rightIcon={{
                      type: 'ant-design',
                      name: 'down',
                      size: 18,
                    }}
                    inputContainerStyle={leadStyles.inputContainerStyle}
                  />
                </TouchableOpacity>
              )}
              name="tillDate"
              defaultValue=""
            />
          </View>
        </View>
        <View style={{height: 20}} />

        <View style={styles.fieldSet}>
          <Controller
            control={control}
            rules={{
              required: {
                value: true,
                message: 'Proposal to is required*',
              },
            }}
            render={({field: {onChange, onBlur, value, ref}}) => (
              <>
                {errors?.proposalTo?.message && (
                  <Text color={ERROR_COLOR} ml={12}>
                    {errors?.proposalTo?.message}
                  </Text>
                )}
                <CustomInput
                  onBlur={onBlur}
                  ref={ref}
                  onChangeText={onChange}
                  value={value}
                  placeholder="Proposal to*"
                  label="Proposal to*"
                  inputContainerStyle={styles.inputContainerStyle}
                  returnKeyType="next"
                  onSubmitEditing={() => {
                    setFocus('address');
                  }}
                />
              </>
            )}
            name="proposalTo"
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
                    returnKeyType="next"
                    onSubmitEditing={() => {
                      setFocus('phone');
                    }}
                  />
                </View>
              )}
              name="country"
              defaultValue=""
            />
          </View>

          <Controller
            control={control}
            rules={{
              required: {
                value: true,
                message: 'Mobile is required*',
              },
            }}
            render={({field: {onChange, onBlur, value, ref}}) => (
              <>
                {errors?.phone?.message && (
                  <Text color={ERROR_COLOR} ml={12}>
                    {errors?.phone?.message}
                  </Text>
                )}
                <CustomInput
                  onBlur={onBlur}
                  ref={ref}
                  onChangeText={onChange}
                  value={value}
                  placeholder="Mobile*"
                  label="Mobile*"
                  keyboardType="numeric"
                  maxLength={10}
                  inputContainerStyle={styles.inputContainerStyle}
                  returnKeyType="next"
                  onSubmitEditing={() => {
                    setFocus('email');
                  }}
                />
              </>
            )}
            name="phone"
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
                placeholder="Email (optional)"
                label="Email (optional)"
                keyboardType="email-address"
                inputContainerStyle={styles.inputContainerStyle}
              />
            )}
            name="email"
            defaultValue=""
          />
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
                onSubmitEditing={() => setFocus('longDescription')}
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
                onSubmitEditing={() => setFocus('quantity')}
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
                  onSubmitEditing={() => setFocus('rate')}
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
          <View style={styles.invoiceView}>
            <Text ff={PRIMARY_BOLD} ta={'left'} fs={16} color={THEME_COLOR}>
              SGST:
            </Text>
            <Text ta={'right'}>
              +₹
              {(selectedTaxType === 'IGST' ? 0 : parseFloat(tax).toFixed(2)) /
                2}
            </Text>
          </View>
          <View style={styles.invoiceView}>
            <Text ff={PRIMARY_BOLD} ta={'left'} fs={16} color={THEME_COLOR}>
              CGST:
            </Text>
            <Text ta={'right'}>
              +₹
              {(selectedTaxType === 'IGST' ? 0 : parseFloat(tax).toFixed(2)) /
                2}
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
          loading={editProposalStatus === STATUS.FETCHING}
        />

        <DateTimePickerModal
          isVisible={openProposalDatePicker}
          mode="date"
          onConfirm={res => {
            setOpenProposalDatePicker(false);
            setValue('proposalDate', res);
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
            setValue('tillDate', res);
          }}
          onCancel={() => {
            setOpenTillDatePicker(false);
          }}
          is24Hour={true}
          timePickerModeAndroid="clock"
        />
        <RelatedToSelectDialog
          visible={relatedToDialog}
          toggle={toggleRelatedToDialog}
          data={RelatedToData}
          setValue={setValue}
          setSelectedValue={setSelectedRelatedTo}
          // loading={loading}
        />
        <LeadSelectDialog
          visible={leadDialog}
          toggle={toggleLeadDialog}
          data={allLeadData}
          setValue={setValue}
          setSelectedValue={setSelectedLead}
          // loading={loading}
        />
        <CustomerSelectDialog
          visible={customerDialog}
          toggle={toggleCustomerDialog}
          data={allCustomerData}
          setValue={setValue}
          setSelectedValue={setSelectedCustomer}
          // loading={loading}
        />
        <StatusSelectDialog
          visible={statusDialog}
          toggle={toggleStatusDialog}
          data={proposalStatusListData}
          setValue={setValue}
          setSelectedValue={setSelectedStatus}
          // loading={loading}
        />
        <StaffSelectDialog
          visible={staffDialog}
          toggle={toggleStaffDialog}
          data={staffListData?.staffs}
          setValue={setValue}
          setSelectedValue={setSelectedStaff}
          // loading={loading}
        />
        <VisitorSelectDialog
          visible={visitorDialog}
          toggle={toggleVisitorDialog}
          data={staffListData?.staffs}
          setValue={setValue}
          setSelectedValue={setSelectedVisitor}
        />
        <SourceSelectDialog
          visible={sourceDialog}
          toggle={toggleSourceDialog}
          data={SourceData}
          setValue={setValue}
          setSelectedValue={setSelectedSource}
          // loading={loading}
        />
        <GroupSelectDialog
          visible={groupDialog}
          toggle={toggleGroupDialog}
          data={itemsGroupsData}
          setValue={setValue}
          setSelectedValue={setSelectedGroup}
          // loading={loading}
        />
        <ItemSelectDialog
          visible={itemDialog}
          toggle={toggleItemDialog}
          data={saleItemsData}
          setValue={setValue}
          setSelectedValue={setSelectedItem}
          // loading={loading}
        />
        <ShowAsSelectDialog
          visible={showAsDialog}
          toggle={toggleShowAsDialog}
          data={ShowasData}
          setValue={setValue}
          setSelectedValue={setSelectedShowAs}
          // loading={loading}
        />
        <TaxTypeSelectDialog
          visible={taxTypeDialog}
          toggle={toggleTaxTypeDialog}
          data={TaxData}
          setValue={setValue}
          setSelectedValue={setSelectedTaxType}
          // loading={loading}
        />
        <TaxSelectDialog
          visible={taxDialog}
          toggle={toggleTaxDialog}
          data={taxPerCentArray}
          setValue={setValue}
          setSelectedValue={setSelectedTax}
          // loading={loading}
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
export default EditProposalScreen;
