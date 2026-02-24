import React, {useEffect, useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import BaseView from '../../../components/baseView';
import {GRAY_COLOR, WHITE, appStyles} from '../../../theme';
import {Controller, useForm} from 'react-hook-form';
import CustomInput from '../../../components/customInput';
import {ScrollView, StyleSheet, TouchableOpacity, View} from 'react-native';
import {STORAGE_KEYS, getData} from '../../../service/local_storage';
import {useMutation, useQuery} from '@tanstack/react-query';
import {apis} from '../../../service/api';
import {showErrorToast, showSuccessToast} from '../../../utils/ToastManager';
import Loader from '../../../components/loader';
import {ROUTES} from '../../../navigation/routes';
import {RefreshControl} from 'react-native';
import BackButton from '../../../components/backButton';
import CustomButton from '../../../components/customButton';
import dayjs from 'dayjs';
import DatePicker from 'react-native-modal-datetime-picker';
import {useAppStore} from '../../../store/useAppStore';
import {
  MultiItemSelectDialog,
  StaffSelectDialog,
} from '../../../components/staffSelectDialog';
import {useCrmStore} from '../../../store/useCrmStore';
import {size} from 'lodash';

const NewMeetingScreen = () => {
  const navigation = useNavigation();
  const vendorId = useAppStore(s => s.vendorId);
  const [openDatePicker, setOpenDatePicker] = useState(false);
  const [meetingTime, setMeetingTime] = useState(null);
  const [loginData, setLoginData] = useState({});
  const [selectedStaff, setSelectedStaff] = useState([]);
  const [staffDialog, setStaffDialog] = useState(false);
  const toggleStaffDialog = () => setStaffDialog(!staffDialog);
  const getAllSaleItems = useCrmStore(s => s.getAllSaleItems);
  const getItemsStatus = useCrmStore(s => s.getItemsStatus);
  const saleItemsData = useCrmStore(s => s.saleItemsData);
  const [selectedItem, setSelectedItem] = useState([]);
  const [itemDialog, setItemDialog] = useState(false);
  const toggleItemDialog = () => setItemDialog(!itemDialog);

  const [MeetingData] = useState({
    name: null,
    mobile: null,
    company: null,
    location: null,
    service: null,
    meetingDate: null,
    addItem: null,
  });
  const {control, getValues, setValue} = useForm({
    defaultValues: MeetingData,
  });

  useEffect(() => {
    getData(STORAGE_KEYS.LOGIN_DATA)
      .then(retrievedData => {
        if (retrievedData) {
          setLoginData(retrievedData);
          getAllSaleItems({
            VENDOR_ID: retrievedData?.company_id,
            length: 2000,
          });
        } else {
          console.warn('No data found');
        }
      })
      .catch(error => {
        console.error('Error retrieving data:', error);
      });
  }, []);

  const {data: staffListData, refetch: refetchStaffData} = useQuery({
    queryKey: ['StaffListDataAtMeeting'],
    queryFn: async () => {
      const res = await apis.getAllStaff({
        VENDOR_ID: vendorId,
      });
      return res?.data?.data;
    },
    enabled: !!vendorId,
  });

  const {mutate: addMeeting, isPending: isAdding} = useMutation({
    mutationFn: async payload => {
      const res = await apis.addMeeting(payload);
      return res.data;
    },
    onSuccess: data => {
      if (data?.success) {
        showSuccessToast(data?.message);
        setValue('mobile', null);
        setValue('name', null);
        setValue('company', null);
        setValue('location', null);
        setValue('service', null);
        navigation.navigate(ROUTES.MEETINGS_NAVIGATOR);
      } else {
        showErrorToast(data?.message);
      }
    },
  });
  const onAdd = () => {
    const data = getValues();
    var phoneNumberRegex = /^[1-9]\d{9}$/;
    if (!data?.name) {
      showErrorToast('Client Name is required!');
      return true;
    } else if (!data?.mobile || !phoneNumberRegex.test(data?.mobile)) {
      showErrorToast('Client Mobile no. is required!');
      return true;
    } else if (!meetingTime) {
      showErrorToast('Meeting Time is required!');
      return true;
    } else {
      let serviceString =
        size(selectedItem) > 0
          ? selectedItem?.map(i => i.TITLE).join(', ')
          : null;
      const payload = {
        company_id: loginData?.company_id,
        user_id: loginData?.employer_id,
        client_mobile: data?.mobile,
        client_name: data?.name,
        schedule_date: dayjs(meetingTime).format('YYYY-MM-DD HH:mm:ss'),
        company_name: data?.company,
        service_name: serviceString,
        address: data?.location,
        assigned_staff_id: selectedStaff?.ID,
      };
      addMeeting(payload);
    }
  };

  return (
    <BaseView style={{backgroundColor: WHITE}}>
      <BackButton title={'Create New Meeting'} />
      <ScrollView
        contentContainerStyle={styles.contentContainerStyle}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl refreshing={false} onRefresh={() => {}} />
        }>
        <Loader loading={isAdding} />
        <View style={styles.inputContainer}>
          <Controller
            control={control}
            rules={{
              required: true,
            }}
            render={({field: {onChange, onBlur, value}}) => (
              <TouchableOpacity
                onPress={() => {
                  setStaffDialog(true);
                }}>
                <CustomInput
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value?.NAME}
                  placeholder="Staff to assign"
                  editable={false}
                  rightIcon={{
                    type: 'ant-design',
                    name: 'down',
                    size: 18,
                  }}
                  inputContainerStyle={styles.inputContainerStyle}
                />
              </TouchableOpacity>
            )}
            name="staffToAssign"
            defaultValue=""
          />

          <Controller
            control={control}
            rules={{
              required: true,
            }}
            render={({field: {onChange, onBlur, value}}) => (
              <TouchableOpacity onPress={toggleItemDialog}>
                <CustomInput
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value && value.map(v => v.TITLE).join(', ')}
                  placeholder="Service Name"
                  editable={false}
                  rightIcon={{
                    type: 'ant-design',
                    name: 'down',
                    size: 18,
                  }}
                  inputContainerStyle={styles.inputContainerStyle}
                />
              </TouchableOpacity>
            )}
            name="addItem"
            defaultValue=""
          />

          <Controller
            control={control}
            rules={{
              required: false,
            }}
            render={({field: {onChange, onBlur, value}}) => (
              <CustomInput
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                placeholder="Enter Client Name"
                label="Enter Client Name"
                inputContainerStyle={styles.inputContainerStyle}
              />
            )}
            name="name"
            defaultValue=""
          />
          <Controller
            control={control}
            rules={{
              required: false,
            }}
            render={({field: {onChange, onBlur, value}}) => (
              <CustomInput
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                placeholder="Enter Client Mobile No."
                label="Enter Client Mobile No."
                keyboardType="numeric"
                maxLength={10}
                inputContainerStyle={styles.inputContainerStyle}
              />
            )}
            name="mobile"
            defaultValue=""
          />
          <Controller
            control={control}
            rules={{
              required: false,
            }}
            render={({field: {onChange, onBlur, value}}) => (
              <CustomInput
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                placeholder="Enter Company Name"
                label="Enter Company Name"
                inputContainerStyle={styles.inputContainerStyle}
              />
            )}
            name="company"
            defaultValue=""
          />

          <TouchableOpacity
            onPress={() => {
              setOpenDatePicker(true);
            }}>
            <Controller
              control={control}
              rules={{
                required: false,
              }}
              render={({field: {onChange, onBlur, value}}) => (
                <CustomInput
                  value={
                    meetingTime &&
                    dayjs(meetingTime).format('DD MMM, YYYY hh:mm a')
                  }
                  editable={false}
                  onChangeText={onChange}
                  placeholder="Meeting Time"
                  inputContainerStyle={styles.inputContainerStyle}
                  containerStyle={{zIndex: 1}}
                  leftIcon={{
                    type: 'ant-design',
                    name: 'calendar',
                    size: 18,
                    color: GRAY_COLOR,
                  }}
                />
              )}
              name="meetingDate"
              defaultValue=""
            />
          </TouchableOpacity>
          <Controller
            control={control}
            rules={{
              required: false,
            }}
            render={({field: {onChange, onBlur, value}}) => (
              <CustomInput
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                placeholder="Enter Meeting Location"
                label="Enter Meeting Location"
                inputContainerStyle={styles.inputContainerStyle}
              />
            )}
            name="location"
            defaultValue=""
          />

          <CustomButton title={'Submit'} onPress={onAdd} />
        </View>
      </ScrollView>
      <StaffSelectDialog
        visible={staffDialog}
        toggle={toggleStaffDialog}
        data={staffListData?.staffs}
        setValue={setValue}
        setSelectedValue={setSelectedStaff}
      />

      <MultiItemSelectDialog
        visible={itemDialog}
        toggle={toggleItemDialog}
        data={saleItemsData}
        setValue={data => setValue('addItem', data)}
        setSelectedValue={setSelectedItem}
        selectedValue={selectedItem}
        title={'Service'}
      />
      <DatePicker
        modal
        mode={'datetime'}
        isVisible={openDatePicker}
        date={meetingTime ?? new Date()}
        onConfirm={res => {
          setOpenDatePicker(false);
          setMeetingTime(res);
        }}
        onCancel={() => {
          setOpenDatePicker(false);
        }}
        minimumDate={dayjs().toDate()}
        title={'Select Meeting Time'}
      />
    </BaseView>
  );
};
const styles = StyleSheet.create({
  inputContainerStyle: {
    borderWidth: 1,
  },
  inputContainer: {
    ...appStyles.shadow,
    padding: 16,
    backgroundColor: WHITE,
  },
});

export default NewMeetingScreen;
