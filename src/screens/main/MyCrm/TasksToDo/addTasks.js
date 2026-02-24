import React, {useState} from 'react';
import BaseView from '../../../../components/baseView';
import BackButton from '../../../../components/backButton';
import {
  ERROR_COLOR,
  GRAY_COLOR,
  THEME_COLOR,
  appStyles,
} from '../../../../theme';
import {Controller, useForm} from 'react-hook-form';
import {ScrollView, StyleSheet, TouchableOpacity} from 'react-native';
import CustomInput from '../../../../components/customInput';
import {
  GroupSelectDialog,
  PrioritySelectDialog,
  RelatedToSelectDialog,
  RepeatData,
  RepeatSelectDialog,
  StaffSelectDialog,
} from '../../../../components/staffSelectDialog';
import {View} from 'react-native';
import CustomButton from '../../../../components/customButton';
import {useCrmStore} from '../../../../store/useCrmStore';
import Loader from '../../../../components/loader';
import {STATUS} from '../../../../constants';
import UseStatusCheck from '../../../../constants/UseStatusCheck';
import {useNavigation, useRoute} from '@react-navigation/native';
import {leadStyles} from '../Leads/myLeads';
import dayjs from 'dayjs';
import DateTimePickerModal from 'react-native-modal-datetime-picker';

import Text from '../../../../components/customText';

const AddTasksScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {loginData, staffListData} = route.params;
  const [ItemData] = useState({
    subject: null,
    startDate: new Date(),
    dueDate: null,
    repeatOn: null,
    priority: 'MEDIUM',
    staffToAssign: null,
    relatedTo: 'GENERAL',
    taskDescription: null,
  });
  const {
    control,
    setValue,
    getValues,
    handleSubmit,
    formState: {errors},
  } = useForm({
    defaultValues: ItemData,
  });
  const [selectedGroup, setSelectedGroup] = useState([]);
  const [groupDialog, setGroupDialog] = useState(false);
  const toggleGroupDialog = () => setGroupDialog(!groupDialog);

  const [selectedRelatedTo, setSelectedRelatedTo] = useState([]);
  const [relatedToDialog, setRelatedToDialog] = useState(false);
  const toggleRelatedToDialog = () => setRelatedToDialog(!relatedToDialog);

  const [selectedStaff, setSelectedStaff] = useState([]);
  const [staffDialog, setStaffDialog] = useState(false);
  const toggleStaffDialog = () => setStaffDialog(!staffDialog);

  const [selectedPriority, setSelectedPriority] = useState([]);
  const [priorityDialog, setPriorityDialog] = useState(false);
  const togglePriorityDialog = () => setPriorityDialog(!priorityDialog);

  const [selectedRepeat, setSelectedRepeat] = useState([]);
  const [repeatDialog, setRepeatDialog] = useState(false);
  const toggleRepeatDialog = () => setRepeatDialog(!repeatDialog);

  const getAllItemGroups = useCrmStore(s => s.getAllItemGroups);
  const itemsGroupsData = useCrmStore(s => s.itemsGroupsData);
  const getItemGroupStatus = useCrmStore(s => s.getItemGroupStatus);
  const [openStartDatePicker, setOpenStartDatePicker] = useState(false);
  const [openDueDatePicker, setOpenDueDatePicker] = useState(false);

  const addTask = useCrmStore(s => s.addTask);
  const addTaskStatus = useCrmStore(s => s.addTaskStatus);

  const onSubmit = () => {
    const data = getValues();
    addTask({
      VENDOR_ID: loginData?.company_id,
      SUBJECT: data?.subject,
      DUE_DATE: data?.dueDate && dayjs(data?.dueDate).toISOString(),
      START_DATE: data?.startDate && dayjs(data?.startDate).toISOString(),
      PRIORITY: data?.priority === 'HIGH' ? 'HEIGH' : data?.priority,
      REPEAT_ON: data?.repeatOn?.ID,
      RELATED_TO: data?.relatedTo,
      DETAILS: data?.taskDescription,
      STAFF_ID: data?.staffToAssign?.ID,
    });
  };

  UseStatusCheck({
    status: addTaskStatus,
    onSuccess: () => {
      navigation.goBack();
    },
    onError: () => {},
  });
  return (
    <BaseView>
      <Loader loading={getItemGroupStatus === STATUS.FETCHING} />
      <BackButton
        title={'Add Task'}
        iconColor={THEME_COLOR}
        titleColor={THEME_COLOR}
      />
      <ScrollView contentContainerStyle={appStyles.scrollStyle}>
        <Controller
          control={control}
          rules={{
            required: {value: true, message: 'Subject is required*'},
          }}
          render={({field: {onChange, onBlur, value}}) => (
            <>
              {errors?.subject?.message && (
                <Text color={ERROR_COLOR} ml={12}>
                  {errors?.subject?.message}
                </Text>
              )}

              <CustomInput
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
        <View style={appStyles.row}>
          <Controller
            control={control}
            rules={{
              required: {
                value: true,
                message: 'Start Date is required*',
              },
            }}
            render={({field: {onChange, onBlur, value}}) => (
              <TouchableOpacity
                style={leadStyles.containerStyle}
                onPress={() => setOpenStartDatePicker(true)}>
                {errors?.startDate?.message && (
                  <Text color={ERROR_COLOR} ml={12}>
                    {errors?.startDate?.message}
                  </Text>
                )}

                <CustomInput
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value && dayjs(value).format('YYYY-MM-DD')}
                  placeholder="Start Date*"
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
            name="startDate"
            defaultValue=""
          />
          <Controller
            control={control}
            rules={{
              required: {
                value: true,
                message: 'Due Date is required*',
              },
            }}
            render={({field: {onChange, onBlur, value}}) => (
              <TouchableOpacity
                style={leadStyles.containerStyle}
                onPress={() => setOpenDueDatePicker(true)}>
                {errors?.dueDate?.message && (
                  <Text color={ERROR_COLOR} ml={12}>
                    {errors?.dueDate?.message}
                  </Text>
                )}

                <CustomInput
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value && dayjs(value).format('YYYY-MM-DD')}
                  editable={false}
                  placeholder={'Due Date*'}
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
        <View style={appStyles.row}>
          <Controller
            control={control}
            rules={{
              required: {value: true, message: 'Priority is required*'},
            }}
            render={({field: {onChange, onBlur, value}}) => (
              <TouchableOpacity
                style={leadStyles.containerStyle}
                onPress={() => setPriorityDialog(true)}>
                {errors?.priority?.message && (
                  <Text color={ERROR_COLOR} ml={12}>
                    {errors?.priority?.message}
                  </Text>
                )}

                <CustomInput
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  placeholder="Priority*"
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
            name="priority"
            defaultValue=""
          />

          <Controller
            control={control}
            rules={{
              required: false,
            }}
            render={({field: {onChange, onBlur, value}}) => (
              <TouchableOpacity
                style={leadStyles.containerStyle}
                onPress={() => setRepeatDialog(true)}>
                <CustomInput
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value?.TITLE}
                  placeholder="Repeat On"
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
            name="repeatOn"
            defaultValue=""
          />
        </View>
        <View style={appStyles.row}>
          <Controller
            control={control}
            rules={{
              required: false,
            }}
            render={({field: {onChange, onBlur, value}}) => (
              <TouchableOpacity
                style={leadStyles.containerStyle}
                onPress={() => setRelatedToDialog(true)}>
                <CustomInput
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                  placeholder="Related To"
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
          <Controller
            control={control}
            rules={{
              required: {
                value: true,
                message: 'Staff is required*',
              },
            }}
            render={({field: {onChange, onBlur, value}}) => (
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
        </View>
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
              placeholder="Task Description"
              label="Task Description"
              multiline
              numberOfLines={4}
              inputContainerStyle={styles.inputContainerStyle}
            />
          )}
          name="taskDescription"
          defaultValue=""
        />

        <CustomButton
          title={'Submit'}
          buttonStyle={{backgroundColor: THEME_COLOR}}
          onPress={handleSubmit(onSubmit)}
          loading={addTaskStatus === STATUS.FETCHING}
        />
      </ScrollView>
      <GroupSelectDialog
        visible={groupDialog}
        toggle={toggleGroupDialog}
        data={itemsGroupsData}
        setValue={setValue}
        setSelectedValue={setSelectedGroup}
      />

      <DateTimePickerModal
        isVisible={openStartDatePicker}
        mode="date"
        onConfirm={res => {
          setOpenStartDatePicker(false);
          setValue('startDate', res);
        }}
        onCancel={() => {
          setOpenStartDatePicker(false);
        }}
        is24Hour={true}
        timePickerModeAndroid="clock"
      />

      <DateTimePickerModal
        isVisible={openDueDatePicker}
        mode="date"
        onConfirm={res => {
          setOpenDueDatePicker(false);
          setValue('dueDate', res);
        }}
        onCancel={() => {
          setOpenDueDatePicker(false);
        }}
        is24Hour={true}
        timePickerModeAndroid="clock"
      />
      <RelatedToSelectDialog
        visible={relatedToDialog}
        toggle={toggleRelatedToDialog}
        data={['GENERAL', 'CUSTOMER', 'LEAD', 'TELECALLING']}
        setValue={setValue}
        setSelectedValue={setSelectedRelatedTo}
      />
      <PrioritySelectDialog
        visible={priorityDialog}
        toggle={togglePriorityDialog}
        data={['LOW', 'MEDIUM', 'HIGH', 'URGENT']}
        setValue={setValue}
        setSelectedValue={setSelectedPriority}
      />
      <RepeatSelectDialog
        visible={repeatDialog}
        toggle={toggleRepeatDialog}
        data={RepeatData}
        setValue={setValue}
        setSelectedValue={setSelectedRepeat}
      />
      <StaffSelectDialog
        visible={staffDialog}
        toggle={toggleStaffDialog}
        data={staffListData?.staffs}
        setValue={setValue}
        setSelectedValue={setSelectedStaff}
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
});

export default AddTasksScreen;
