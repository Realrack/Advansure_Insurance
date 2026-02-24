import React, {useEffect, useState} from 'react';
import {
  BackHandler,
  ScrollView,
  StyleSheet,
  View,
  TouchableOpacity,
} from 'react-native';
import {Icon} from '@rneui/themed';
import Text from '../../../../components/customText';
import BaseView from '../../../../components/baseView';
import {
  BLACK,
  GRAY_COLOR,
  PRIMARY,
  PRIMARY_SEMIBOLD,
  TEXT_COLOR_SECONDARY,
  THEME_COLOR,
  WHITE,
  appStyles,
} from '../../../../theme';
import {Controller, useForm} from 'react-hook-form';
import CustomInput from '../../../../components/customInput';
import {
  LeadStatusSelectDialog,
  StatusSelectDialog2,
} from '../../../../components/staffSelectDialog';
import CustomButton from '../../../../components/customButton';
import {useNavigation, useRoute} from '@react-navigation/native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import dayjs from 'dayjs';
import {useCrmStore} from '../../../../store/useCrmStore';
import {STATUS} from '../../../../constants';
import UseStatusCheck from '../../../../constants/UseStatusCheck';
import {
  LeadFollowUpValidation,
  TeleFollowUpValidation,
} from '../../../../Validation';
import {showErrorToast, showSuccessToast} from '../../../../utils/ToastManager';
import CallLogs from 'react-native-call-log';
import {useAppStore} from '../../../../store/useAppStore';
import {useMutation, useQuery} from '@tanstack/react-query';
import {apis} from '../../../../service/api';
import Loader from '../../../../components/loader';

const LeadAfterCallScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {customerData, from, leadStatusListData} = route.params;
  const vendorId = useAppStore(s => s.vendorId);
  const isAdmin = useAppStore(s => s.isAdmin);
  const userId = useAppStore(s => s.userId);
  const [openRemainderDatePicker, setOpenRemainderDatePicker] = useState(null);
  const [remainderDateAndTime, setRemainderDateAndTime] = useState(null);
  const [loading, setLoading] = useState(false);
  const [StatusDatas] = useState({
    status: from === 'Customer' ? 'Follow Up' : null,
    remainderDateAndTime: null,
    remarks: null,
    leadStatus: null,
  });

  useEffect(() => {
    if (from === 'Lead') {
      const tempArrayStatus = customerData?.status
        ?.filter(i => i.selected == 1)
        .map(i => {
          return {...i, ID: i.id, TITLE: i.name};
        });
      setValue('leadStatus', tempArrayStatus[0]);
    }
  }, [from]);
  const CallCom = async () => {
    setLoading(true);
    try {
      const callDurations = await CallLogs.load(1);
      return callDurations;
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    const backAction = () => {
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );
    return () => backHandler.remove();
  }, []);

  const {control, setValue, getValues} = useForm({
    defaultValues: StatusDatas,
  });
  const [selectedStatus, setSelectedStatus] = useState([]);
  const [statusDialog, setStatusDialog] = useState(false);
  const toggleStatusDialog = () => setStatusDialog(!statusDialog);

  const [selectedLeadStatus, setSelectedLeadStatus] = useState([]);
  const [leadStatusDialog, setLeadStatusDialog] = useState(false);
  const toggleLeadStatusDialog = () => setLeadStatusDialog(!leadStatusDialog);

  const addCustomerFollowUp = useCrmStore(s => s.addCustomerFollowUp);
  const customerFollowUpStatus = useCrmStore(s => s.customerFollowUpStatus);
  const [controller, setController] = useState(new AbortController());

  // Function to create a new AbortController instance
  const createNewController = () => {
    const newController = new AbortController();
    setController(newController);
    return newController;
  };

  const {mutate: addTelecallingFollowUp, isPending: telecallingFollowUpStatus} =
    useMutation({
      mutationFn: async payload => {
        const res = await apis.telecallingFollowUp(payload, controller.signal);
        return res.data;
      },
      onSuccess: data => {
        if (data?.type === 'success') {
          showSuccessToast(data?.message);
          navigation.goBack();
        } else if (data?.message || data?.error) {
          showErrorToast(data?.message || data?.error);
        } else {
          showErrorToast('Request Timed Out! Please try again.');
        }
      },
    });
  const dropTelecalling = useCrmStore(s => s.dropTelecalling);
  const dropTelecallingStatus = useCrmStore(s => s.dropTelecallingStatus);

  const addLeadFollowUp = useCrmStore(s => s.addLeadFollowUp);
  const leadFollowUpStatus = useCrmStore(s => s.leadFollowUpStatus);

  const updateLeadStatus = useCrmStore(s => s.updateLeadStatus);
  const updateLeadStatusStatus = useCrmStore(s => s.updateLeadStatusStatus);

  const {data: teleStatusListData, isLoading} = useQuery({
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

        navigation.goBack();
      } else {
        showErrorToast(data?.message);
      }
    },
  });

  const onSubmit = async () => {
    try {
      // Fetch the call log data
      const callLogsData = await CallCom();

      // Extract call duration and time if available
      const callDuration =
        callLogsData.length > 0 ? callLogsData[0].duration : null;
      const callTime =
        callLogsData.length > 0 ? callLogsData[0].dateTime : null;

      // if (!callDuration || !callTime) {
      //   throw new Error('Call duration or time is missing');
      // }

      // Format the duration
      function formatDuration(seconds) {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const remainingSeconds = seconds % 60;
        const formattedHours = String(hours).padStart(2, '0');
        const formattedMinutes = String(minutes).padStart(2, '0');
        const formattedSeconds = String(remainingSeconds).padStart(2, '0');
        return `${formattedHours}:${formattedMinutes}:${formattedSeconds}`;
      }

      const formattedDuration = formatDuration(callDuration);

      // Prepare parameters
      const data = getValues();
      const customerParams = {
        VENDOR_ID: vendorId,
        REMARKS: data?.remarks,
        REMINDER_DATE: dayjs(remainderDateAndTime).format(
          'YYYY-MM-DDTHH:mm:ss[Z]',
        ),
        REMINDER_TIME: dayjs(remainderDateAndTime).format(
          'YYYY-MM-DDTHH:mm:ss[Z]',
        ),
        STAFF_ID: !isAdmin ? userId : null,
        ASSIGNED_STAFF_ID: userId,
        TITLE: data?.status,
        CUSTOMER_ID: customerData?.ID,
        DURATION: formattedDuration,
        CALL_START: callTime,
      };
      const telecallingParams = {
        VENDOR_ID: vendorId,
        TELECALLING_ID: customerData?.ID,
        TITLE: data?.status ?? 'Busy',
        CALL_MULTIPLE: customerData?.CALL_MULTIPLE == 1 ? '1' : '2',
        REMARKS: data?.remarks,
        REMINDER_DATE:
          data?.status === 'Call Back' || data?.status === 'Interested'
            ? dayjs(remainderDateAndTime).format('YYYY-MM-DDTHH:mm:ss[Z]')
            : null,
        REMINDER_TIME:
          data?.status === 'Call Back' || data?.status === 'Interested'
            ? dayjs(remainderDateAndTime).format('YYYY-MM-DDTHH:mm:ss[Z]')
            : null,
        STAFF_ID: !isAdmin ? userId : null,
        ASSIGNED_STAFF_ID: userId,
        DURATION: formattedDuration,
        CALL_START: callTime,
      };
      const dropParamsTelecalling = {
        VENDOR_ID: vendorId,
        ID: customerData?.ID,
        REASON: data?.remarks,
        CALL_MULTIPLE: customerData?.CALL_MULTIPLE == 1 ? '1' : null,
        ASSIGNED_STAFF_ID: userId,
        DURATION: formattedDuration,
        CALL_START: callTime,
      };
      const LeadParams = {
        VENDOR_ID: vendorId,
        REMARKS: data?.remarks,
        REMINDER_DATE: dayjs(remainderDateAndTime).format(
          'YYYY-MM-DDTHH:mm:ss[Z]',
        ),
        REMINDER_TIME: dayjs(remainderDateAndTime).format(
          'YYYY-MM-DDTHH:mm:ss[Z]',
        ),
        STAFF_ID: !isAdmin ? userId : null,
        ASSIGNED_STAFF_ID: userId,
        TITLE: 'Follow Up',
        LEAD_ID: customerData?.ID,
        DURATION: formattedDuration,
        CALL_START: callTime,
      };
      const StatusUpdateParams = {
        VENDOR_ID: vendorId,
        ID: customerData?.ID,
        STATUS_ID: data?.leadStatus?.ID,
      };
      const DropLeadParams = {
        VENDOR_ID: vendorId,
        ID: customerData?.ID,
        DURATION: formattedDuration,
        CALL_START: callTime,
      };
      const DropLeadFollowUp = {
        VENDOR_ID: vendorId,
        REMARKS: data?.remarks,
        REMINDER_DATE: null,
        REMINDER_TIME: null,
        STAFF_ID: !isAdmin ? userId : null,
        ASSIGNED_STAFF_ID: userId,
        TITLE: 'Drop Lead',
        LEAD_ID: customerData?.ID,
        DURATION: formattedDuration,
        CALL_START: callTime,
      };
      // Process actions based on the source and status
      if (from === 'Customer') {
        await addCustomerFollowUp(customerParams);
      } else if (from === 'Lead' && data?.status === 'Follow Up') {
        const errors = LeadFollowUpValidation(data);
        if (!errors) {
          await addLeadFollowUp(LeadParams);
          await updateLeadStatus(StatusUpdateParams);
        }
      } else if (from === 'Lead' && data?.status === 'Drop Lead') {
        await addLeadFollowUp(DropLeadFollowUp);
        dropLead(DropLeadParams);
      } else if (from === 'Telecalling' && data?.status === 'Not Interested') {
        await dropTelecalling(dropParamsTelecalling);
      } else if (from === 'Telecalling' && data?.status) {
        const errors = TeleFollowUpValidation(data);
        if (!errors) {
          addTelecallingFollowUp(telecallingParams);
        }
      } else {
        showErrorToast(' Please choose status of call!');
      }
    } catch (error) {
      showErrorToast('Error fetching call log data or processing request');
      console.error(error);
    }
  };
  UseStatusCheck({
    status: customerFollowUpStatus,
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
  UseStatusCheck({
    status: leadFollowUpStatus || updateLeadStatusStatus,
    onSuccess: () => {
      navigation.goBack();
    },
    onError: () => {},
  });
  useEffect(() => {
    if (telecallingFollowUpStatus) {
      setTimeout(() => {
        controller.abort();
        createNewController();
        setLoading(false);
      }, 25000);
    }
  }, [telecallingFollowUpStatus]);

  const {status} = getValues();
  return (
    <BaseView>
      <Loader loading={isLoading} />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={{...appStyles.rowSpread, padding: 8}}>
          <Text color={TEXT_COLOR_SECONDARY} fs={16}>
            Dispose call
          </Text>
          <TouchableOpacity
            style={appStyles.shadow}
            onPress={() => navigation.goBack()}>
            <Icon
              name="close"
              color={PRIMARY}
              reverse={true}
              reverseColor="#fff"
              size={14}
            />
          </TouchableOpacity>
        </View>

        <Text style={styles.tempImg}>{customerData?.NAME?.slice(0, 1)}</Text>

        <View style={styles.infoCard}>
          {customerData?.PHONE && (
            <Text ff={PRIMARY_SEMIBOLD} fs={15} color={THEME_COLOR}>
              {customerData?.PHONE}
            </Text>
          )}
          {customerData?.NAME && (
            <Text ff={PRIMARY_SEMIBOLD} fs={15} color={THEME_COLOR}>
              {customerData?.NAME}
            </Text>
          )}

          {customerData?.COMPANY && (
            <Text ff={PRIMARY_SEMIBOLD} fs={15} color={THEME_COLOR}>
              {`(${customerData?.COMPANY})`}
            </Text>
          )}
          {customerData?.EMAIL && (
            <View style={{...appStyles.row, flex: 1}}>
              <Text color={GRAY_COLOR} style={{alignSelf: 'flex-start'}}>
                Email:
              </Text>
              <Text ml={10} color={BLACK} style={{flex: 1}}>
                {customerData?.EMAIL}
              </Text>
            </View>
          )}
          {customerData?.WEBSITE && (
            <View style={{...appStyles.row, flex: 1}}>
              <Text color={GRAY_COLOR} style={{alignSelf: 'flex-start'}}>
                Website:
              </Text>
              <Text ml={10} color={BLACK} style={{flex: 1}}>
                {customerData?.WEBSITE}
              </Text>
            </View>
          )}
          {customerData?.GST && (
            <View style={{...appStyles.row, flex: 1}}>
              <Text color={GRAY_COLOR} style={{alignSelf: 'flex-start'}}>
                GST Number:
              </Text>
              <Text ml={10} color={BLACK} style={{flex: 1}}>
                {customerData?.GST}
              </Text>
            </View>
          )}
          {customerData?.ADDRESS && (
            <View style={{...appStyles.row, flex: 1}}>
              <Text color={GRAY_COLOR} style={{alignSelf: 'flex-start'}}>
                Address:
              </Text>
              <Text ml={10} color={BLACK} style={{flex: 1}}>
                {customerData?.ADDRESS}
              </Text>
            </View>
          )}
          {customerData?.CITY && (
            <View style={{...appStyles.row, flex: 1}}>
              <Text color={GRAY_COLOR} style={{alignSelf: 'flex-start'}}>
                City:
              </Text>
              <Text ml={10} color={BLACK} style={{flex: 1}}>
                {customerData?.CITY}
              </Text>
            </View>
          )}
          {customerData?.STATE && (
            <View style={{...appStyles.row, flex: 1}}>
              <Text color={GRAY_COLOR} style={{alignSelf: 'flex-start'}}>
                State:
              </Text>
              <Text ml={10} color={BLACK} style={{flex: 1}}>
                {customerData?.STATE}
              </Text>
            </View>
          )}
          {customerData?.ZIPCODE && (
            <View style={{...appStyles.row, flex: 1}}>
              <Text color={GRAY_COLOR} style={{alignSelf: 'flex-start'}}>
                Zipcode:
              </Text>
              <Text ml={10} color={BLACK} style={{flex: 1}}>
                {customerData?.ZIPCODE}
              </Text>
            </View>
          )}
          {customerData?.COUNTRY && customerData?.COUNTRY != 0 && (
            <View style={{...appStyles.row, flex: 1}}>
              <Text color={GRAY_COLOR} style={{alignSelf: 'flex-start'}}>
                Country:
              </Text>
              <Text ml={10} color={BLACK} style={{flex: 1}}>
                {customerData?.COUNTRY == 1 ? 'India' : customerData?.COUNTRY}
              </Text>
            </View>
          )}
        </View>
        <Text style={styles.labelText}>What happened on Call?</Text>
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
        {from === 'Lead' && (
          <Controller
            control={control}
            rules={{
              required: true,
            }}
            render={({field: {onChange, onBlur, value}}) => (
              <TouchableOpacity onPress={() => setLeadStatusDialog(true)}>
                <CustomInput
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value?.TITLE}
                  editable={false}
                  placeholder="Lead Status*"
                  rightIcon={{type: 'ant-design', name: 'down', size: 18}}
                  inputContainerStyle={styles.inputContainerStyle}
                />
              </TouchableOpacity>
            )}
            name="leadStatus"
            defaultValue=""
          />
        )}
        {(status === 'Call Back' ||
          status === 'Interested' ||
          status === 'Follow Up') && (
          <Controller
            control={control}
            rules={{
              required: true,
            }}
            render={({field: {onChange, onBlur, value}}) => (
              <TouchableOpacity
                onPress={() => setOpenRemainderDatePicker(true)}>
                <CustomInput
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value && dayjs(value).format('YYYY/MM/DD hh:mm a')}
                  placeholder="Reminder Date and Time*"
                  editable={false}
                  leftIcon={{
                    type: 'ant-design',
                    name: 'calendar',
                    size: 18,
                    color: GRAY_COLOR,
                  }}
                  inputContainerStyle={{borderWidth: 1}}
                  containerStyle={{zIndex: 1}}
                />
              </TouchableOpacity>
            )}
            name="remainderDateAndTime"
            defaultValue=""
          />
        )}
        {from === 'Lead' && getValues('status') === 'Drop Lead' ? null : (
          <Controller
            control={control}
            rules={{
              required: true,
            }}
            render={({field: {onChange, onBlur, value, onFocus}}) => (
              <CustomInput
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                placeholder="Remarks"
                inputContainerStyle={styles.inputContainerStyle}
                label="Remarks"
                labelStyle={styles.labelStyle}
              />
            )}
            name="remarks"
            defaultValue=""
          />
        )}

        <CustomButton
          onPress={onSubmit}
          title={'Submit'}
          containerStyle={{marginBottom: 30}}
          loading={
            customerFollowUpStatus === STATUS.FETCHING ||
            telecallingFollowUpStatus ||
            dropTelecallingStatus === STATUS.FETCHING ||
            leadFollowUpStatus === STATUS.FETCHING ||
            updateLeadStatusStatus === STATUS.FETCHING ||
            loading ||
            isDroppingLead
          }
        />
      </ScrollView>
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
      {from === 'Lead' && (
        <LeadStatusSelectDialog
          visible={leadStatusDialog}
          toggle={toggleLeadStatusDialog}
          data={leadStatusListData?.statuss}
          setValue={setValue}
          setSelectedValue={setSelectedLeadStatus}
        />
      )}

      <DateTimePickerModal
        isVisible={openRemainderDatePicker}
        mode="datetime"
        onConfirm={res => {
          setOpenRemainderDatePicker(false);
          setValue('remainderDateAndTime', res);
          setRemainderDateAndTime(res);
        }}
        onCancel={() => {
          setOpenRemainderDatePicker(false);
        }}
        minimumDate={dayjs().toDate()}
        is24Hour={false}
        timePickerModeAndroid="clock"
      />
    </BaseView>
  );
};

const styles = StyleSheet.create({
  tempImg: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: PRIMARY,
    textAlign: 'center',
    fontSize: 60,
    color: WHITE,
    verticalAlign: 'middle',
    alignSelf: 'center',
  },
  inputContainerStyle: {
    borderWidth: 1,
  },
  labelText: {
    color: THEME_COLOR,
    marginLeft: 13,
    marginVertical: 8,
    fontSize: 14,
  },
  infoCard: {
    ...appStyles.shadow,
    margin: 16,
    backgroundColor: WHITE,
    borderRadius: 10,
    padding: 12,
  },
});
export default LeadAfterCallScreen;
