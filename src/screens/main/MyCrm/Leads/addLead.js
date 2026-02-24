import React, {useState} from 'react';
import BaseView from '../../../../components/baseView';
import BackButton from '../../../../components/backButton';
import CustomInput from '../../../../components/customInput';
import CustomButton from '../../../../components/customButton';
import {
  MultiSelectDialog2,
  SingleSelectDialog,
  SourceSelectDialog,
  StaffSelectDialog,
  StatusSelectDialog,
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
import {leadStyles} from './myLeads';
import {useNavigation, useRoute} from '@react-navigation/native';
import {AddLeadValidation} from '../../../../Validation';
import Text from '../../../../components/customText';
import {useAppStore} from '../../../../store/useAppStore';
import {useMutation, useQuery} from '@tanstack/react-query';
import {apis} from '../../../../service/api';
import {showErrorToast, showSuccessToast} from '../../../../utils/ToastManager';
import {Icon} from '@rneui/themed';
import {ICON_ORIGIN} from '../../../../constants';
import {size} from 'lodash';
import Loader from '../../../../components/loader';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import dayjs from 'dayjs';

const AddLeadScreen = () => {
  const navigation = useNavigation();
  const isTeamLeader = useAppStore(s => s.isTeamLeader);
  const userId = useAppStore(s => s.userId);
  const vendorId = useAppStore(s => s.vendorId);
  const [items, setItems] = useState([]);
  const route = useRoute();
  const {staffListData, leadSourceListData, leadStatusListData} = route.params;
  const [ProjectData] = useState({
    staffToAssign: null,
    source: null,
    status: null,
    name: null,
    mobile: null,
    company: null,
    website: null,
    gst: null,
    address: null,
    city: null,
    state: null,
    zipcode: null,
    country: null,
    tags: null,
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

  const {data: customFieldsData, isLoading: isCustomFieldLoading} = useQuery({
    queryKey: ['CustomFieldsLead'],
    queryFn: async () => {
      const res = await apis.getCustomFields('getCustomfields/lead', {
        VENDOR_ID: vendorId,
      });
      return res.data?.data;
    },
    enabled: !!vendorId,
  });

  const [selectedStaff, setSelectedStaff] = useState([]);
  const [staffDialog, setStaffDialog] = useState(false);
  const toggleStaffDialog = () => setStaffDialog(!staffDialog);

  const [selectedSource, setSelectedSource] = useState([]);
  const [sourceDialog, setSourceDialog] = useState(false);
  const toggleSourceDialog = () => setSourceDialog(!sourceDialog);

  const [selectedStatus, setSelectedStatus] = useState([]);
  const [statusDialog, setStatusDialog] = useState(false);
  const toggleStatusDialog = () => setStatusDialog(!statusDialog);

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

  const {mutate: addLead, isPending: isAddingLead} = useMutation({
    mutationFn: async payload => {
      const res = await apis.addLead(payload);
      return res.data;
    },
    onSuccess: data => {
      if (data?.type === 'success') {
        showSuccessToast(data?.message);
        navigation.goBack();
      } else {
        showErrorToast(data?.message);
      }
    },
  });

  const onSubmit = () => {
    const fieldData = getValues();
    const ValidErrors = AddLeadValidation(fieldData, isTeamLeader);
    if (!ValidErrors) {
      let tagString = size(items) > 0 ? items?.join(', ') : null;
      const customFieldsDatas =
        size(customFieldsData) > 0 &&
        customFieldsData?.map(item => {
          return {
            ID: item?.ID,
            SELECTED_VALUE: fieldData[item?.SLUG] || null,
          };
        });

      addLead({
        VENDOR_ID: vendorId,
        ASSIGNED_STAFF_ID: isTeamLeader ? fieldData?.staffToAssign?.ID : userId,
        STATUS: fieldData?.status?.ID,
        SOURCE: fieldData?.source?.ID,
        NAME: fieldData?.name,
        PHONE: fieldData?.mobile,
        EMAIL: fieldData?.email,
        COMPANY: fieldData?.company,
        WEBSITE: fieldData?.website,
        GST: fieldData?.gst,
        ADDRESS: fieldData?.address,
        CITY: fieldData?.city,
        STATE: fieldData?.state,
        ZIPCODE: fieldData?.zipcode,
        COUNTRY: '1',
        TAGS: tagString,
        CUSTOM: JSON.stringify(customFieldsDatas),
      });
    }
  };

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
      <BackButton
        title={'Add Lead'}
        titleColor={THEME_COLOR}
        iconColor={THEME_COLOR}
      />
      <Loader loading={isCustomFieldLoading} />
      <ScrollView contentContainerStyle={appStyles.scrollStyle}>
        {isTeamLeader && (
          <Controller
            control={control}
            rules={{
              required: {
                value: isTeamLeader,
                message: 'Staff is required*',
              },
            }}
            render={({field: {onChange, onBlur, value}}) => (
              <TouchableOpacity onPress={() => setStaffDialog(true)}>
                {errors?.staffToAssign?.message && (
                  <Text color={ERROR_COLOR} ml={12}>
                    {errors?.staffToAssign?.message}
                  </Text>
                )}
                <CustomInput
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value?.NAME}
                  editable={false}
                  placeholder="Staff To Assign*"
                  rightIcon={{type: 'ant-design', name: 'down', size: 18}}
                  inputContainerStyle={styles.inputContainerStyle}
                  returnKeyType="next"
                />
              </TouchableOpacity>
            )}
            name="staffToAssign"
            defaultValue=""
          />
        )}

        <View style={appStyles.rowSpread}>
          <Controller
            control={control}
            rules={{
              required: {value: true, message: 'Source is required*'},
            }}
            render={({field: {onChange, onBlur, value}}) => (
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
          <Controller
            control={control}
            rules={{
              required: {value: true, message: 'Status is required*'},
            }}
            render={({field: {onChange, onBlur, value}}) => (
              <TouchableOpacity
                style={leadStyles.containerStyle}
                onPress={() => setStatusDialog(true)}>
                {errors?.status?.message && (
                  <Text color={ERROR_COLOR} ml={12}>
                    {errors?.status?.message}
                  </Text>
                )}
                <CustomInput
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value?.TITLE}
                  editable={false}
                  placeholder="Status*"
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
                  // justifyContent: 'center',
                  // alignItems: 'center',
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
                    // ...appStyles.shadow,
                    justifyContent: 'center',
                    alignItems: 'center',
                    // backgroundColor: WHITE,
                    // borderRadius: 50,
                    // borderWidth: 1,
                    // borderColor: BLACK,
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
            required: {value: true, message: 'Name is required*'},
          }}
          render={({field: {onChange, onBlur, value, ref}}) => (
            <>
              {errors?.name?.message && (
                <Text color={ERROR_COLOR} ml={12}>
                  {errors?.name?.message}
                </Text>
              )}
              <CustomInput
                ref={ref}
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                placeholder="Name*"
                inputContainerStyle={styles.inputContainerStyle}
                label="Name*"
                labelStyle={styles.labelStyle}
                returnKeyType="next"
                onSubmitEditing={() => {
                  setFocus('mobile');
                }}
              />
            </>
          )}
          name="name"
          defaultValue=""
        />

        <Controller
          control={control}
          rules={{
            required: {value: true, message: 'Mobile number is required*'},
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
                placeholder="Mobile*"
                label="Mobile"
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
              keyboardType="email-address"
              inputContainerStyle={styles.inputContainerStyle}
              label="Email"
              labelStyle={styles.labelStyle}
              returnKeyType="next"
              onSubmitEditing={() => setFocus('company')}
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
              onSubmitEditing={() => setFocus('website')}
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
              onSubmitEditing={() => setFocus('address')}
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

        {size(customFieldsData) > 0 &&
          customFieldsData?.map(item =>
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
                    onPress={() => toggleDialog(item?.SLUG)}>
                    {errors?.[item?.SLUG]?.message && (
                      <Text color={ERROR_COLOR} ml={12}>
                        {errors?.[item?.SLUG]?.message}
                      </Text>
                    )}
                    <CustomInput
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value && value}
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
          loading={isAddingLead}
        />
      </ScrollView>
      <StaffSelectDialog
        visible={staffDialog}
        toggle={toggleStaffDialog}
        data={staffListData?.staffs}
        setValue={setValue}
        setSelectedValue={setSelectedStaff}
      />
      <SourceSelectDialog
        visible={sourceDialog}
        toggle={toggleSourceDialog}
        data={leadSourceListData?.sources}
        setValue={setValue}
        setSelectedValue={setSelectedSource}
      />
      <StatusSelectDialog
        visible={statusDialog}
        toggle={toggleStatusDialog}
        data={leadStatusListData?.statuss}
        setValue={setValue}
        setSelectedValue={setSelectedStatus}
      />

      {size(customFieldsData) > 0 &&
        customFieldsData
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
      {size(customFieldsData) > 0 &&
        customFieldsData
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
              selectedValue={multiSelectDialogSelectedValues[item?.SLUG] || []}
              title={item?.FIELD_NAME}
            />
          ))}

      {size(customFieldsData) > 0 &&
        customFieldsData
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
export default AddLeadScreen;
