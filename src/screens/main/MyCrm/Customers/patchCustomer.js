/* eslint-disable react-hooks/exhaustive-deps */
import React, {useEffect, useState} from 'react';
import BaseView from '../../../../components/baseView';
import BackButton from '../../../../components/backButton';
import CustomInput from '../../../../components/customInput';
import CustomButton from '../../../../components/customButton';
import {
  MultiSelectDialog,
  MultiSelectDialog2,
  SingleSelectDialog,
  SourceSelectDialog,
  StaffSelectDialog,
} from '../../../../components/staffSelectDialog';
import {Controller, useForm} from 'react-hook-form';
import {StyleSheet, View} from 'react-native';
import {
  ERROR_COLOR,
  GRAY_COLOR,
  SUCCESS_COLOR,
  THEME_COLOR,
  WHITE,
  appStyles,
} from '../../../../theme';
import {ScrollView} from 'react-native';
import {TouchableOpacity} from 'react-native';
import {leadStyles} from './myCustomer';
import {useCrmStore} from '../../../../store/useCrmStore';
import {STATUS} from '../../../../constants';
import UseStatusCheck from '../../../../constants/UseStatusCheck';
import {useNavigation, useRoute} from '@react-navigation/native';
import Loader from '../../../../components/loader';
import {AddCustomerValidation} from '../../../../Validation';
import Text from '../../../../components/customText';
import dayjs from 'dayjs';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import {Icon} from '@rneui/themed';
import {ICON_ORIGIN} from '../../../../constants';
import {size} from 'lodash';
import {useAppStore} from '../../../../store/useAppStore';
import {useQuery} from '@tanstack/react-query';
import {apis} from '../../../../service/api';

const PatchCustomerScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {staffListData, loginData, customerData} = route.params;
  const isTeamLeader = useAppStore(s => s.isTeamLeader);
  const userId = useAppStore(s => s.userId);
  const vendorId = useAppStore(s => s.vendorId);
  const [items, setItems] = useState([]);

  const [ProjectData] = useState({
    staffToAssign: null,
    source: null,
    name: null,
    mobile: null,
    company: null,
    email: null,
    gst: null,
    website: null,
    address: null,
    city: null,
    state: null,
    zipcode: null,
    country: null,
    tags: null,
    cusGrp: [],
  });
  const {
    control,
    setValue,
    getValues,
    handleSubmit,
    setFocus,
    formState: {errors},
  } = useForm({
    defaultValues: ProjectData,
  });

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

  useEffect(() => {
    if (size(customFieldValues?.customfields) > 0) {
      customFieldValues?.customfields?.forEach(item => {
        if (item?.FIELD_VALUE) {
          setValue(item?.SLUG, item?.FIELD_VALUE);
        }
      });
    }
  }, [customFieldValues]);
  const [multiSelectInitialValues, setMultiSelectInitialValues] = useState({});

  useEffect(() => {
    if (size(customFieldValues?.customfields) > 0) {
      customFieldValues?.customfields?.forEach(item => {
        // Check if a matching field is found and set the value
        if (item?.FIELD_TYPE === 'multiselect' && item?.FIELD_VALUES) {
          const selectedValues = item?.FIELD_VALUE
            ? item?.FIELD_VALUE.split(',').map(value => value.trim())
            : [];
          setMultiSelectInitialValues(prevState => ({
            ...prevState,
            [item?.SLUG]: selectedValues,
          }));
        }
      });
    }
  }, [customFieldValues]);

  useEffect(() => {
    if (customerData) {
      const tempArrayStaff = customerData?.staff
        ?.filter(i => i.selected == 1)
        .map(i => {
          return {...i, ID: i.id, NAME: i.name};
        });
      setValue('staffToAssign', tempArrayStaff[0]);

      const tempArraySource = customerData?.source
        ?.filter(i => i.selected == 1)
        .map(i => {
          return {...i, ID: i.id, TITLE: i.name};
        });
      setValue('source', tempArraySource[0]);

      const groupNames = customerData?.GROUPS_NAME?.split(',');
      const groupIds = customerData?.GROUPS_ID?.split(',');

      const groupArray = groupNames?.map((name, index) => ({
        ID: parseInt(groupIds[index]),
        NAME: name.trim(),
      }));
      setValue('cusGrp', groupArray);
      setValue('name', customerData?.NAME);
      setValue('mobile', customerData?.PHONE);
      setValue('email', customerData?.EMAIL);
      setValue('company', customerData?.COMPANY);
      setValue('website', customerData?.WEBSITE);
      setValue('gst', customerData?.GST);
      setValue('address', customerData?.ADDRESS);
      setValue('city', customerData?.CITY);
      setValue('state', customerData?.STATE);
      setValue('zipcode', customerData?.ZIPCODE);
      setValue('country', 'India');
      setItems(customerData?.TAGS ? customerData?.TAGS?.split(', ') : []);
    }
  }, [customerData]);

  const [selectedStaff, setSelectedStaff] = useState([]);
  const [staffDialog, setStaffDialog] = useState(false);
  const toggleStaffDialog = () => setStaffDialog(!staffDialog);

  const [selectedSource, setSelectedSource] = useState([]);
  const [sourceDialog, setSourceDialog] = useState(false);
  const toggleSourceDialog = () => setSourceDialog(!sourceDialog);

  const [selectedGroup, setSelectedGroup] = useState([]);
  const [groupDialog, setGroupDialog] = useState(false);
  const toggleGroupDialog = () => setGroupDialog(!groupDialog);

  const getSourceList = useCrmStore(s => s.getSourceList);
  const sourceListData = useCrmStore(s => s.sourceListData);
  const sourceListStatus = useCrmStore(s => s.sourceListStatus);

  const getCustomerGroupList = useCrmStore(s => s.getCustomerGroupList);
  const customerGroupsListData = useCrmStore(s => s.customerGroupsListData);
  const customerGroupStatus = useCrmStore(s => s.customerGroupStatus);

  const patchCustomer = useCrmStore(s => s.patchCustomer);
  const patchCustomerStatus = useCrmStore(s => s.patchCustomerStatus);

  const loading =
    sourceListStatus === STATUS.FETCHING ||
    customerGroupStatus === STATUS.FETCHING ||
    isCustomFieldValuesLoading;

  useEffect(() => {
    if (loginData) {
      getSourceList({
        VENDOR_ID: loginData?.company_id,
      });
      getCustomerGroupList({
        VENDOR_ID: loginData?.company_id,
      });
    }
  }, [loginData]);
  const [dialogStates, setDialogStates] = useState({});
  const [multiSelectDialogSelectedValues, setMultiSelectDialogSelectedValues] =
    useState({});

  // Function to toggle dialog visibility
  const toggleDialog = dialogKey => {
    setDialogStates(prevState => ({
      ...prevState,
      [dialogKey]: !prevState[dialogKey],
    }));
  };

  const handleMultiSelectDialogChange = (dialogKey, selectedValues) => {
    setMultiSelectDialogSelectedValues(prevState => ({
      ...prevState,
      [dialogKey]: selectedValues,
    }));
  };

  const onSubmit = () => {
    const data = getValues();
    const validerrors = AddCustomerValidation(data, isTeamLeader);
    if (!validerrors) {
      let tagString = size(items) > 0 ? items?.join(', ') : null;
      const customFieldsDatas = customFieldValues?.customfields?.map(item => {
        return {
          ID: item?.ID,
          SELECTED_VALUE: data[item?.SLUG] || 'na',
        };
      });

      patchCustomer({
        VENDOR_ID: loginData?.company_id,
        ID: customerData?.ID,
        NAME: data?.name,
        PHONE: data?.mobile,
        STAFF_ID: isTeamLeader ? data?.staffToAssign?.ID : userId,
        ASSIGNED_STAFF_ID: isTeamLeader ? data?.staffToAssign?.ID : userId,
        COMPANY: data?.company,
        GST: data?.gst,
        CONTACT_NUMBER: data?.contact,
        EMAIL: data?.email,
        WEBSITE: data?.website,
        ADDRESS: data?.address,
        CITY: data?.city,
        STATE: data?.state,
        ZIPCODE: data?.zipcode,
        COUNTRY: 1,
        GROUP: data?.cusGrp?.map(c => c.ID),
        SOURCE: data?.source?.ID,
        TAGS: tagString,
        DESCRIPTION: customerData?.DESCRIPTION,
        CUSTOM: JSON.stringify(customFieldsDatas),
      });
    }
  };

  UseStatusCheck({
    status: patchCustomerStatus,
    onSuccess: () => {
      navigation.goBack();
    },
    onError: () => {},
  });

  const handleItemSubmission = item => {
    setItems([...items, item?.trim()]);
    setValue('tags', ''); // Clear input after adding item
  };
  const handleItemRemoval = index => {
    const updatedItems = [...items];
    updatedItems.splice(index, 1);
    setItems(updatedItems);
  };

  return (
    <BaseView>
      <Loader loading={loading} />
      <BackButton
        title={'Edit Customer'}
        titleColor={THEME_COLOR}
        iconColor={THEME_COLOR}
      />
      <ScrollView contentContainerStyle={appStyles.scrollStyle}>
        <View style={appStyles.rowSpread}>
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
                  onPress={() => setStaffDialog(true)}
                  style={leadStyles.containerStyle}>
                  {errors?.staffToAssign?.message && (
                    <Text color={ERROR_COLOR} ml={12}>
                      {errors?.staffToAssign?.message}
                    </Text>
                  )}
                  <CustomInput
                    onBlur={onBlur}
                    onChangeText={onChange}
                    ref={ref}
                    value={value?.NAME}
                    editable={false}
                    placeholder="Staff To Assign*"
                    rightIcon={{type: 'ant-design', name: 'down', size: 18}}
                    inputContainerStyle={styles.inputContainerStyle}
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
              required: {value: true, message: 'Source is required*'},
            }}
            render={({field: {onChange, onBlur, value, ref}}) => (
              <TouchableOpacity
                style={leadStyles.containerStyle}
                onPress={() => setSourceDialog(true)}>
                {errors?.source?.message && (
                  <Text color={ERROR_COLOR} ml={12}>
                    {errors?.source?.message}
                  </Text>
                )}
                <CustomInput
                  onBlur={onBlur}
                  onChangeText={onChange}
                  ref={ref}
                  value={value?.TITLE}
                  placeholder="Source*"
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
            name="source"
            defaultValue=""
          />
        </View>

        {size(items) > 0 && (
          <View
            style={{
              ...appStyles.row,
              flexWrap: 'wrap',
              marginBottom: 10,
              marginLeft: 12,
            }}>
            <Text style={appStyles.title}>Items:</Text>

            {items?.map((item, index) => (
              <View
                key={index.toString()}
                style={{
                  ...appStyles.row,
                  backgroundColor: SUCCESS_COLOR,
                  padding: 4,
                  borderRadius: 20,
                  marginHorizontal: 8,
                  marginVertical: 4,
                }}>
                <Text
                  style={{
                    ...appStyles.subTitle,
                    fontSize: 14,
                    color: WHITE,
                    verticalAlign: 'middle',
                  }}>
                  {item}
                </Text>
                <TouchableOpacity
                  onPress={() => handleItemRemoval(index)}
                  style={{
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}>
                  <Icon
                    name={'cross'}
                    color={ERROR_COLOR}
                    type={ICON_ORIGIN.ENTYPO}
                    size={18}
                  />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
        <Controller
          control={control}
          rules={{
            required: false,
          }}
          render={({field: {onChange, onBlur, value, ref}}) => (
            <CustomInput
              ref={ref}
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              placeholder="Add Items"
              inputContainerStyle={styles.inputContainerStyle}
              labelStyle={styles.labelStyle}
              onSubmitEditing={() => {
                if (value) {
                  handleItemSubmission(value);
                }
              }}
              blurOnSubmit={value && false}
            />
          )}
          name="tags"
          defaultValue=""
        />

        <Controller
          control={control}
          rules={{
            required: {value: true, message: 'Phone number is required*'},
          }}
          render={({field: {onChange, onBlur, value, ref}}) => (
            <>
              {errors?.mobile?.message && (
                <Text color={ERROR_COLOR} ml={12}>
                  {errors?.mobile?.message}
                </Text>
              )}
              <CustomInput
                ref={ref}
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                placeholder="Phone*"
                label="Phone*"
                keyboardType="numeric"
                maxLength={10}
                labelStyle={styles.labelStyle}
                inputContainerStyle={styles.inputContainerStyle}
                returnKeyType="next"
                onSubmitEditing={() => {
                  setFocus('email');
                }}
              />
            </>
          )}
          name="mobile"
          defaultValue=""
        />
        <Controller
          control={control}
          rules={{
            required: false,
          }}
          render={({field: {onChange, onBlur, value, ref}}) => (
            <CustomInput
              ref={ref}
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              placeholder="Email"
              label="Email"
              keyboardType="email-address"
              labelStyle={styles.labelStyle}
              inputContainerStyle={styles.inputContainerStyle}
              returnKeyType="next"
              onSubmitEditing={() => {
                setFocus('company');
              }}
            />
          )}
          name="email"
          defaultValue=""
        />

        <Controller
          control={control}
          rules={{
            required: false,
          }}
          render={({field: {onChange, onBlur, value, ref}}) => (
            <CustomInput
              ref={ref}
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              placeholder="Company"
              inputContainerStyle={styles.inputContainerStyle}
              label="Company"
              labelStyle={styles.labelStyle}
              returnKeyType="next"
              onSubmitEditing={() => {
                setFocus('website');
              }}
            />
          )}
          name="company"
          defaultValue=""
        />
        <Controller
          control={control}
          rules={{
            required: false,
          }}
          render={({field: {onChange, onBlur, value, ref}}) => (
            <CustomInput
              ref={ref}
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              placeholder="Website"
              inputContainerStyle={styles.inputContainerStyle}
              label="Website"
              labelStyle={styles.labelStyle}
              returnKeyType="next"
              onSubmitEditing={() => setFocus('gst')}
            />
          )}
          name="website"
          defaultValue=""
        />
        <Controller
          control={control}
          rules={{
            required: false,
          }}
          render={({field: {onChange, onBlur, value, ref}}) => (
            <CustomInput
              ref={ref}
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              placeholder="GST Number"
              inputContainerStyle={styles.inputContainerStyle}
              label="GST Number"
              labelStyle={styles.labelStyle}
              returnKeyType="next"
              onSubmitEditing={() => {
                setFocus('tags');
              }}
            />
          )}
          name="gst"
          defaultValue=""
        />

        <Controller
          control={control}
          rules={{
            required: false,
          }}
          render={({field: {onChange, onBlur, value, ref}}) => (
            <CustomInput
              ref={ref}
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              placeholder="Address..."
              label="Address..."
              multiline
              numberOfLines={4}
              labelStyle={styles.labelStyle}
              inputContainerStyle={styles.inputContainerStyle}
            />
          )}
          name="address"
          defaultValue=""
        />
        <View
          style={{
            ...appStyles.row,
          }}>
          <Controller
            control={control}
            rules={{
              required: false,
            }}
            render={({field: {onChange, onBlur, value, ref}}) => (
              <CustomInput
                ref={ref}
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                inputContainerStyle={leadStyles.inputContainerStyle}
                containerStyle={{flex: 1}}
                placeholder="City"
                label="City"
                returnKeyType="next"
                onSubmitEditing={() => setFocus('state')}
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
                ref={ref}
                onChangeText={onChange}
                onBlur={onBlur}
                value={value && value}
                placeholder="State"
                label="State"
                returnKeyType="next"
                onSubmitEditing={() => setFocus('zipcode')}
                containerStyle={{flex: 1}}
                inputContainerStyle={leadStyles.inputContainerStyle}
              />
            )}
            name="state"
            defaultValue=""
          />
        </View>
        <Controller
          control={control}
          rules={{
            required: false,
          }}
          render={({field: {onChange, onBlur, value, ref}}) => (
            <CustomInput
              ref={ref}
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              inputContainerStyle={leadStyles.inputContainerStyle}
              keyboardType="numeric"
              maxLength={6}
              placeholder="Pincode"
              label="Pincode"
              returnKeyType="next"
              onSubmitEditing={() => setFocus('country')}
            />
          )}
          name="zipcode"
          defaultValue=""
        />

        <Controller
          control={control}
          rules={{
            required: false,
          }}
          render={({field: {onChange, onBlur, value, ref}}) => (
            <TouchableOpacity
              onPress={() => setGroupDialog(true)}
              style={leadStyles.containerStyle}>
              <CustomInput
                onBlur={onBlur}
                onChangeText={onChange}
                ref={ref}
                value={value && value.map(v => v.NAME).join(', ')}
                editable={false}
                placeholder="Customer Group (optional)"
                rightIcon={{type: 'ant-design', name: 'down', size: 18}}
                inputContainerStyle={styles.inputContainerStyle}
              />
            </TouchableOpacity>
          )}
          name="cusGrp"
          defaultValue=""
        />

        {size(customFieldValues?.customfields) > 0 &&
          customFieldValues?.customfields?.map(item =>
            item?.FIELD_TYPE === 'text' ||
            item?.FIELD_TYPE === 'number' ||
            item?.FIELD_TYPE === 'textarea' ? (
              <Controller
                key={item?.ID}
                control={control}
                rules={{
                  required: {
                    value: item?.IS_REQUIRED == 1,
                    message: `${item?.FIELD_NAME} is required*`,
                  },
                }}
                render={({field: {onChange, onBlur, value}}) => (
                  <>
                    {errors?.[item?.SLUG]?.message && (
                      <Text color={ERROR_COLOR} ml={12}>
                        {errors?.[item?.SLUG]?.message}
                      </Text>
                    )}

                    <CustomInput
                      onBlur={onBlur}
                      onChangeText={text => {
                        onChange(text);
                        setValue(item?.SLUG, text);
                      }}
                      value={value}
                      placeholder={`${item?.FIELD_NAME}${
                        item?.IS_REQUIRED == 1 ? '*' : ''
                      }`}
                      label={`${item?.FIELD_NAME}${
                        item?.IS_REQUIRED == 1 ? '*' : ''
                      }`}
                      multiline={item?.FIELD_TYPE === 'textarea'}
                      numberOfLines={item?.FIELD_TYPE === 'textarea' ? 3 : 1}
                      keyboardType={
                        item?.FIELD_TYPE === 'number'
                          ? 'numeric'
                          : 'email-address'
                      }
                      labelStyle={styles.labelStyle}
                      inputContainerStyle={styles.inputContainerStyle}
                    />
                  </>
                )}
                name={item?.SLUG}
                defaultValue=""
              />
            ) : item?.FIELD_TYPE === 'select' ||
              item?.FIELD_TYPE === 'multiselect' ? (
              <View
                key={item?.ID}
                style={{
                  ...appStyles.row,
                }}>
                <Controller
                  control={control}
                  rules={{
                    required: {
                      value: item?.IS_REQUIRED == 1,
                      message: `${item?.FIELD_NAME} is required*`,
                    },
                  }}
                  render={({field: {onChange, onBlur, value}}) => (
                    <>
                      {errors?.[item?.SLUG]?.message && (
                        <Text color={ERROR_COLOR} ml={12}>
                          {errors?.[item?.SLUG]?.message}
                        </Text>
                      )}

                      <TouchableOpacity
                        style={leadStyles.containerStyle}
                        onPress={() => {
                          toggleDialog(item?.SLUG);
                        }}>
                        <CustomInput
                          onBlur={onBlur}
                          onChangeText={onChange}
                          value={value}
                          placeholder={`${item?.FIELD_NAME}${
                            item?.IS_REQUIRED == 1 ? '*' : ''
                          }`}
                          editable={false}
                          rightIcon={{
                            type: 'ant-design',
                            name: 'down',
                            size: 18,
                          }}
                          inputContainerStyle={leadStyles.inputContainerStyle}
                        />
                      </TouchableOpacity>
                    </>
                  )}
                  name={item?.SLUG}
                  defaultValue=""
                />
              </View>
            ) : item?.FIELD_TYPE === 'datepicker' ? (
              <Controller
                key={item?.ID}
                control={control}
                rules={{
                  required: {
                    value: item?.IS_REQUIRED == 1,
                    message: `${item?.FIELD_NAME} is required*`,
                  },
                }}
                render={({field: {onChange, onBlur, value}}) => (
                  <TouchableOpacity
                    style={leadStyles.containerStyle}
                    onPress={() => {
                      toggleDialog(item?.SLUG);
                    }}>
                    {errors?.[item?.SLUG]?.message && (
                      <Text color={ERROR_COLOR} ml={12}>
                        {errors?.[item?.SLUG]?.message}
                      </Text>
                    )}
                    <CustomInput
                      value={value && value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      editable={false}
                      inputContainerStyle={leadStyles.inputContainerStyle}
                      containerStyle={{zIndex: 1}}
                      placeholder={`${item?.FIELD_NAME}${
                        item?.IS_REQUIRED == 1 ? '*' : ''
                      }`}
                      leftIcon={{
                        type: 'ant-design',
                        name: 'calendar',
                        size: 18,
                        color: GRAY_COLOR,
                      }}
                    />
                  </TouchableOpacity>
                )}
                name={item?.SLUG}
                defaultValue=""
              />
            ) : null,
          )}

        <CustomButton
          title="Submit"
          buttonStyle={{backgroundColor: THEME_COLOR}}
          onPress={handleSubmit(onSubmit)}
          loading={patchCustomerStatus === STATUS.FETCHING}
        />
      </ScrollView>
      <StaffSelectDialog
        visible={staffDialog}
        toggle={toggleStaffDialog}
        data={staffListData?.staffs}
        setValue={setValue}
        setSelectedValue={setSelectedStaff}
      />
      <MultiSelectDialog
        visible={groupDialog}
        toggle={toggleGroupDialog}
        data={customerGroupsListData}
        setValue={data => setValue('cusGrp', data)}
        setSelectedValue={setSelectedGroup}
        selectedValue={selectedGroup}
        title={'Group'}
        loading={customerGroupStatus === STATUS.FETCHING}
      />
      <SourceSelectDialog
        visible={sourceDialog}
        toggle={toggleSourceDialog}
        data={sourceListData?.sources}
        setValue={setValue}
        setSelectedValue={setSelectedSource}
        loading={sourceListStatus === STATUS.FETCHING}
      />
      {size(customFieldValues?.customfields) > 0 &&
        customFieldValues?.customfields
          ?.filter(item => item?.FIELD_TYPE === 'select')
          .map(item => (
            <SingleSelectDialog
              key={item?.ID} // Make sure to provide a unique key
              visible={dialogStates[item?.SLUG] || false}
              toggle={() => toggleDialog(item?.SLUG)}
              data={item?.FIELD_VALUES?.split('\r\n')}
              setValue={data => setValue(item?.SLUG, data)}
              title={item?.FIELD_NAME}
            />
          ))}
      {size(customFieldValues?.customfields) > 0 &&
        customFieldValues?.customfields
          ?.filter(item => item?.FIELD_TYPE === 'multiselect')
          .map(item => (
            <MultiSelectDialog2
              key={item?.ID}
              visible={dialogStates[item?.SLUG] || false}
              toggle={() => toggleDialog(item?.SLUG)}
              data={item?.FIELD_VALUES?.split('\r\n')}
              setValue={data =>
                setValue(item?.SLUG, data?.map(v => v)?.join(', '))
              }
              setSelectedValue={data =>
                handleMultiSelectDialogChange(item?.SLUG, data)
              }
              selectedValue={
                multiSelectDialogSelectedValues[item?.SLUG] ||
                multiSelectInitialValues[item?.SLUG] ||
                []
              }
              title={item?.FIELD_NAME}
            />
          ))}
      {size(customFieldValues?.customfields) > 0 &&
        customFieldValues?.customfields
          ?.filter(item => item?.FIELD_TYPE === 'datepicker')
          .map(item => (
            <DateTimePickerModal
              key={item?.ID}
              isVisible={dialogStates[item?.SLUG] || false}
              mode="date"
              onConfirm={res => {
                toggleDialog(item?.SLUG);
                setValue(item?.SLUG, dayjs(res).format('YYYY-MM-DD'));
              }}
              onCancel={() => {
                toggleDialog(item?.SLUG);
              }}
              is24Hour={true}
              timePickerModeAndroid="clock"
            />
          ))}
    </BaseView>
  );
};

const styles = StyleSheet.create({
  inputContainerStyle: {
    borderWidth: 1,
    borderColor: THEME_COLOR,
  },
  containerStyle: {
    flex: 1,
  },
  labelStyle: {
    color: THEME_COLOR,
  },
});
export default PatchCustomerScreen;
