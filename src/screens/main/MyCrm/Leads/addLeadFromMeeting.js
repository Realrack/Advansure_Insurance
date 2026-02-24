import React, {useState} from 'react';
import BaseView from '../../../../components/baseView';
import BackButton from '../../../../components/backButton';
import CustomInput from '../../../../components/customInput';
import CustomButton from '../../../../components/customButton';
import {
  SourceSelectDialog,
  StaffSelectDialog,
  StatusSelectDialog,
} from '../../../../components/staffSelectDialog';
import {Controller, useForm} from 'react-hook-form';
import {StyleSheet, View} from 'react-native';
import {
  ERROR_COLOR,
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

const AddLeadFromMeetingScreen = () => {
  const navigation = useNavigation();
  const isMeetingManager = useAppStore(s => s.isMeetingManager);
  const userId = useAppStore(s => s.userId);
  const vendorId = useAppStore(s => s.vendorId);
  const [items, setItems] = useState([]);
  const route = useRoute();
  const {meetingData} = route.params;
  const [ProjectData] = useState({
    staffToAssign: null,
    source: null,
    status: null,
    name: meetingData?.CLIENT_NAME,
    mobile: meetingData?.CLIENT_MOBILE,
    company: meetingData?.COMPANY_NAME,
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

  const {data: staffListData, isPending: fetchingStaff} = useQuery({
    queryKey: ['StaffListDataAtMeeting'],
    queryFn: async () => {
      const res = await apis.getAllStaff({
        VENDOR_ID: vendorId,
      });
      return res?.data?.data;
    },
    enabled: !!vendorId,
  });
  const {data: leadSourceListData, isPending: fetchingSource} = useQuery({
    queryKey: ['SourceListData'],
    queryFn: async () => {
      const res = await apis.leadSource({
        VENDOR_ID: vendorId,
      });
      return res?.data?.data;
    },
    enabled: !!vendorId,
  });
  const {data: leadStatusListData, isPending: fetchingStatus} = useQuery({
    queryKey: ['StatusListData'],
    queryFn: async () => {
      const res = await apis.leadStatus({
        VENDOR_ID: vendorId,
      });
      return res?.data?.data;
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

  const {mutate: changeMeetingLeadStatus, isPending: isChanging} = useMutation({
    mutationFn: async payload => {
      const res = await apis.addMeetingToLead(payload);
      return res.data;
    },
    onSuccess: data => {
      if (data?.success) {
        showSuccessToast(data?.message);
        navigation.goBack();
      } else {
        showErrorToast(data?.message);
      }
    },
  });

  const {mutate: addLead, isPending: isAddingLead} = useMutation({
    mutationFn: async payload => {
      const res = await apis.addLead(payload);
      return res.data;
    },
    onSuccess: data => {
      if (data?.type === 'success') {
        changeMeetingLeadStatus({
          meeting_id: meetingData?.ID,
        });
        // showSuccessToast(data?.message);
        // navigation.goBack();
      } else {
        showErrorToast(data?.message);
      }
    },
  });

  const onSubmit = () => {
    const fieldData = getValues();
    const ValidErrors = AddLeadValidation(fieldData, isMeetingManager);
    if (!ValidErrors) {
      let tagString = size(items) > 0 ? items?.join(', ') : null;

      addLead({
        VENDOR_ID: vendorId,
        ASSIGNED_STAFF_ID: isMeetingManager
          ? fieldData?.staffToAssign?.ID
          : userId,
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
      <ScrollView contentContainerStyle={appStyles.scrollStyle}>
        <Loader loading={fetchingSource || fetchingStatus || fetchingStaff} />
        {isMeetingManager && (
          <Controller
            control={control}
            rules={{
              required: {
                value: isMeetingManager,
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
                keyboardType="numeric"
                maxLength={6}
                placeholder="Zipcode"
                label="Zipcode"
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
              <CustomInput
                ref={ref}
                onChangeText={onChange}
                onBlur={onBlur}
                value={value && value}
                placeholder="Country"
                label="Country"
                containerStyle={{flex: 1}}
                inputContainerStyle={leadStyles.inputContainerStyle}
              />
            )}
            name="country"
            defaultValue=""
          />
        </View>

        <CustomButton
          title="Submit"
          buttonStyle={{backgroundColor: THEME_COLOR}}
          onPress={handleSubmit(onSubmit)}
          loading={isAddingLead}
        />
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
      </ScrollView>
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
export default AddLeadFromMeetingScreen;
