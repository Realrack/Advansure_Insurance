import {View, ScrollView} from 'react-native';
import React, {useState} from 'react';
import BaseView from '../../../../components/baseView';
import {useNavigation, useRoute} from '@react-navigation/native';
import {Controller, useForm} from 'react-hook-form';
import BackButton from '../../../../components/backButton';
import CustomInput from '../../../../components/customInput';
import {StyleSheet} from 'react-native';
import {appStyles, THEME_COLOR} from '../../../../theme';
import {TouchableOpacity} from 'react-native';
import {leadStyles} from './myLeads';
import dayjs from 'dayjs';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import CustomButton from '../../../../components/customButton';
import {useCrmStore} from '../../../../store/useCrmStore';
import {STATUS} from '../../../../constants';
import UseStatusCheck from '../../../../constants/UseStatusCheck';
import {StatusSelectDialog2} from '../../../../components/staffSelectDialog';
import {useAppStore} from '../../../../store/useAppStore';
import {useMutation, useQuery} from '@tanstack/react-query';
import {apis} from '../../../../service/api';
import {showErrorToast, showSuccessToast} from '../../../../utils/ToastManager';
import {
  ManualLeadFollowUpValidation,
  TeleFollowUpValidation,
} from '../../../../Validation';

const AddFollowUpScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const isAdmin = useAppStore(s => s.isAdmin);
  const userId = useAppStore(s => s.userId);
  const vendorId = useAppStore(s => s.vendorId);
  const {customerData, from} = route.params;
  const [FollowUpData] = useState({
    title: null,
    remarks: null,
    remainderDateAndTime: null,
    status: from === 'Customer' || from === 'Lead' ? 'Follow Up' : null,
  });
  const [openDatePicker, setOpenDatePicker] = useState(null);
  const addTelecallingFollowUp = useCrmStore(s => s.addTelecallingFollowUp);
  const telecallingFollowUpStatus = useCrmStore(
    s => s.telecallingFollowUpStatus,
  );

  const dropTelecalling = useCrmStore(s => s.dropTelecalling);
  const dropTelecallingStatus = useCrmStore(s => s.dropTelecallingStatus);

  const addLeadFollowUp = useCrmStore(s => s.addLeadFollowUp);
  const leadFollowUpStatus = useCrmStore(s => s.leadFollowUpStatus);

  const addCustomerFollowUp = useCrmStore(s => s.addCustomerFollowUp);
  const customerFollowUpStatus = useCrmStore(s => s.customerFollowUpStatus);

  const [selectedStatus, setSelectedStatus] = useState([]);
  const [statusDialog, setStatusDialog] = useState(false);
  const toggleStatusDialog = () => setStatusDialog(!statusDialog);

  const {control, setValue, getValues} = useForm({
    defaultValues: FollowUpData,
  });

  const {data: teleStatusListData} = useQuery({
    queryKey: ['TeleStatusListData'],
    queryFn: async () => {
      const res = await apis.getTeleStatusList({
        VENDOR_ID: vendorId,
      });
      return res?.data?.data;
    },
    enabled: !!vendorId,
  });

  const {mutate: dropLead, isPending: isDroppingLead} = useMutation({
    mutationFn: async payload => {
      const res = await apis.dropTheLead(payload);
      return res.data;
    },
    onSuccess: data => {
      if (data?.type === 'success') {
        showSuccessToast(data?.message);
        // setRefresh(!refresh);
        navigation.goBack();
      } else {
        showErrorToast(data?.message);
      }
    },
  });

  const onSubmit = () => {
    const data = getValues();
    const params1 = {
      VENDOR_ID: vendorId,
      REMARKS: data?.remarks,
      REMINDER_DATE:
        data?.remainderDateAndTime &&
        dayjs(data?.remainderDateAndTime).format('YYYY-MM-DD HH:mm:ss'),
      REMINDER_TIME:
        data?.remainderDateAndTime &&
        dayjs(data?.remainderDateAndTime).format('YYYY-MM-DD HH:mm:ss'),
      STAFF_ID: !isAdmin ? userId : null,
      ASSIGNED_STAFF_ID: userId,
      TITLE: 'Follow Up',
      LEAD_ID: customerData?.ID,
    };
    const params2 = {
      VENDOR_ID: vendorId,
      REMARKS: data?.remarks,
      REMINDER_DATE:
        data?.remainderDateAndTime &&
        dayjs(data?.remainderDateAndTime).format('YYYY-MM-DD HH:mm:ss'),
      REMINDER_TIME:
        data?.remainderDateAndTime &&
        dayjs(data?.remainderDateAndTime).format('YYYY-MM-DD HH:mm:ss'),
      STAFF_ID: !isAdmin ? userId : null,
      ASSIGNED_STAFF_ID: userId,
      TITLE: 'Follow Up',
      CUSTOMER_ID: customerData?.ID,
    };
    const param3 = {
      VENDOR_ID: vendorId,
      TELECALLING_ID: customerData?.ID,
      TITLE: data?.status,
      CALL_MULTIPLE: customerData?.CALL_MULTIPLE == 1 ? '1' : '2',
      REMARKS: data?.remarks,
      REMINDER_DATE:
        data?.status === 'Call Back' || data?.status === 'Interested'
          ? dayjs(data?.remainderDateAndTime).format('YYYY-MM-DD HH:mm:ss')
          : null,
      REMINDER_TIME:
        data?.status === 'Call Back' || data?.status === 'Interested'
          ? dayjs(data?.remainderDateAndTime).format('YYYY-MM-DD HH:mm:ss')
          : null,
      STAFF_ID: !isAdmin ? userId : null,
      ASSIGNED_STAFF_ID: userId,
    };
    const dropParamsTelecalling = {
      VENDOR_ID: vendorId,
      ID: customerData?.ID,
      REASON: data?.remarks,
      CALL_MULTIPLE: customerData?.CALL_MULTIPLE == 1 ? '1' : null,
      ASSIGNED_STAFF_ID: userId,
    };
    if (from === 'Lead' && data?.status === 'Follow Up') {
      const errors = ManualLeadFollowUpValidation(data);
      if (!errors) {
        addLeadFollowUp(params1);
      }
    } else if (from === 'Lead' && data?.status === 'Drop Lead') {
      dropLead({
        VENDOR_ID: vendorId,
        ID: customerData?.ID,
      });
    } else if (from === 'Customer') {
      addCustomerFollowUp(params2);
    } else if (from === 'Telecalling' && data?.status === 'Not Interested') {
      dropTelecalling(dropParamsTelecalling);
    } else if (from === 'Telecalling' && data?.status) {
      const errors = TeleFollowUpValidation(data);
      if (!errors) {
        addTelecallingFollowUp(param3);
      }
    } else {
      showErrorToast(' Please choose status of call!');
    }
  };

  UseStatusCheck({
    status: leadFollowUpStatus,
    onSuccess: () => {
      navigation.goBack();
    },
    onError: () => {},
  });
  UseStatusCheck({
    status: customerFollowUpStatus,
    onSuccess: () => {
      navigation.goBack();
    },
    onError: () => {},
  });
  UseStatusCheck({
    status: telecallingFollowUpStatus,
    onSuccess: () => {
      navigation.goBack();
    },
    onError: () => {},
  });
  UseStatusCheck({
    status: dropTelecallingStatus,
    onSuccess: () => {
      navigation.goBack();
    },
    onError: () => {},
  });
  return (
    <BaseView>
      <BackButton title={'Add Followup'} />
      <ScrollView contentContainerStyle={appStyles.scrollStyle}>
        <Controller
          control={control}
          rules={{
            required: true,
          }}
          render={({field: {onChange, onBlur, value}}) => (
            <TouchableOpacity
              disabled={from === 'Customer'}
              onPress={() => setStatusDialog(true)}>
              <CustomInput
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                editable={false}
                placeholder="Status*"
                rightIcon={{type: 'ant-design', name: 'down', size: 18}}
                inputContainerStyle={styles.inputContainerStyle}
              />
            </TouchableOpacity>
          )}
          name="status"
          defaultValue=""
        />
        {from === 'Lead' && getValues('status') === 'Drop Lead' ? null : (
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
                inputContainerStyle={styles.inputContainerStyle}
                placeholder="Remarks"
                label="Remarks"
              />
            )}
            name="remarks"
          />
        )}

        {(from === 'Customer' ||
          getValues('status') === 'Interested' ||
          getValues('status') === 'Call Back' ||
          getValues('status') === 'Follow Up') && (
          <View style={appStyles.row}>
            <Controller
              control={control}
              rules={{
                required: true,
              }}
              render={({field: {onChange, onBlur, value}}) => (
                <TouchableOpacity
                  style={leadStyles.containerStyle}
                  onPress={() => setOpenDatePicker(true)}>
                  <CustomInput
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value && dayjs(value).format('YYYY/MM/DD hh:mm a')}
                    placeholder="Reminder Date and Time*"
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
              name="remainderDateAndTime"
              defaultValue=""
            />
          </View>
        )}
        <CustomButton
          title="Submit"
          buttonStyle={{backgroundColor: THEME_COLOR}}
          onPress={onSubmit}
          loading={
            leadFollowUpStatus === STATUS.FETCHING ||
            telecallingFollowUpStatus === STATUS.FETCHING ||
            customerFollowUpStatus === STATUS.FETCHING
          }
        />
        <StatusSelectDialog2
          visible={statusDialog}
          toggle={toggleStatusDialog}
          data={
            from === 'Telecalling'
              ? teleStatusListData?.map(i => i.TITLE)
              : ['Follow Up', 'Drop Lead']
          }
          setValue={setValue}
          setSelectedValue={setSelectedStatus}
        />

        <DateTimePickerModal
          isVisible={openDatePicker}
          mode="datetime"
          onConfirm={res => {
            setOpenDatePicker(false);
            setValue('remainderDateAndTime', res);
          }}
          onCancel={() => {
            setOpenDatePicker(false);
          }}
          is24Hour={false}
          timePickerModeAndroid="clock"
          minimumDate={new Date()}
        />
      </ScrollView>
    </BaseView>
  );
};

const styles = StyleSheet.create({
  inputContainerStyle: {
    borderWidth: 1,
  },
});

export default AddFollowUpScreen;
