import React, {useEffect, useState} from 'react';
import BaseView from '../../../../components/baseView';
import BackButton from '../../../../components/backButton';
import CustomInput from '../../../../components/customInput';
import CustomButton from '../../../../components/customButton';
import {SingleSelectDialog2} from '../../../../components/staffSelectDialog';
import {Controller, useForm} from 'react-hook-form';
import {StyleSheet} from 'react-native';
import {
  ERROR_COLOR,
  GRAY_COLOR,
  THEME_COLOR,
  appStyles,
} from '../../../../theme';
import {ScrollView} from 'react-native';
import {TouchableOpacity} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import {AddLeadValidation} from '../../../../Validation';
import Text from '../../../../components/customText';
import {useAppStore} from '../../../../store/useAppStore';
import {useMutation} from '@tanstack/react-query';
import {apis} from '../../../../service/api';
import {showErrorToast, showSuccessToast} from '../../../../utils/ToastManager';
import {leadStyles} from '../Leads/myLeads';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import dayjs from 'dayjs';

const EditExpenseScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {staffListData, categoryData, expenseData} = route.params;
  const isAdmin = useAppStore(s => s.isAdmin);
  const vendorId = useAppStore(s => s.vendorId);
  const [ProjectData] = useState({
    amount: null,
    expDate: null,
    type: null,
    comments: null,
    staff: null,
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

  useEffect(() => {
    if (expenseData) {
      const tempArrayStaff = expenseData?.staff
        ?.filter(i => i.selected == 1)
        .map(i => {
          return {...i, ID: i.id, NAME: i.name};
        });

      const tempArrayCategory = expenseData?.TYPES?.filter(
        i => i.selected == 1,
      ).map(i => {
        return {...i, ID: i.id, TITLE: i.name};
      });
      setValue('staff', tempArrayStaff[0]);
      setValue('type', tempArrayCategory[0]);
      setValue('amount', expenseData?.EXPENSE_AMOUNT);
      setValue('expDate', expenseData?.EXPENSE_DATE ?? null);
      setValue('comments', expenseData?.COMMENTS);
    }
  }, [expenseData]);

  const [openFromDatePicker, setOpenFromDatePicker] = useState(false);

  const [staffDialog, setStaffDialog] = useState(false);
  const toggleStaffDialog = () => setStaffDialog(!staffDialog);

  const [categoryDialog, setCategoryDialog] = useState(false);
  const toggleCategoryDialog = () => setCategoryDialog(!categoryDialog);

  const {mutate: addExpense, isPending: isAddingExpense} = useMutation({
    mutationFn: async payload => {
      const res = await apis.editExpense(payload);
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
    addExpense({
      VENDOR_ID: vendorId,
      AMOUNT: fieldData?.amount,
      EXPENSE_DATE:
        fieldData?.expDate && dayjs(fieldData?.expDate).format('YYYY-MM-DD'),
      TYPE: fieldData?.type?.ID,
      COMMENTS: fieldData?.comments,
      STAFF_ID: fieldData?.staff?.ID,
      ID: expenseData?.ID,
    });
  };

  return (
    <BaseView>
      <BackButton
        title={'Edit Expense'}
        titleColor={THEME_COLOR}
        iconColor={THEME_COLOR}
      />
      <ScrollView contentContainerStyle={appStyles.scrollStyle}>
        <Controller
          control={control}
          rules={{
            required: {
              value: true,
              message: 'Staff is required*',
            },
          }}
          render={({field: {onChange, onBlur, value}}) => (
            <TouchableOpacity onPress={() => setStaffDialog(true)}>
              {errors?.staff?.message && (
                <Text color={ERROR_COLOR} ml={12}>
                  {errors?.staff?.message}
                </Text>
              )}
              <CustomInput
                onBlur={onBlur}
                onChangeText={onChange}
                value={value?.NAME}
                editable={false}
                placeholder="Staff*"
                rightIcon={{type: 'ant-design', name: 'down', size: 18}}
                inputContainerStyle={styles.inputContainerStyle}
                returnKeyType="next"
              />
            </TouchableOpacity>
          )}
          name="staff"
          defaultValue=""
        />
        <Controller
          control={control}
          rules={{
            required: {value: true, message: 'Amount is required*'},
          }}
          render={({field: {onChange, onBlur, value, ref}}) => (
            <>
              {errors?.amount?.message && (
                <Text color={ERROR_COLOR} ml={12}>
                  {errors?.amount?.message}
                </Text>
              )}
              <CustomInput
                ref={ref}
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                placeholder="Amount*"
                inputContainerStyle={styles.inputContainerStyle}
                label="Amount*"
                labelStyle={styles.labelStyle}
                keyboardType="numeric"
                returnKeyType="next"
                onSubmitEditing={() => {
                  setFocus('comments');
                }}
              />
            </>
          )}
          name="amount"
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
              placeholder="Comments"
              inputContainerStyle={styles.inputContainerStyle}
              label="Comments"
              labelStyle={styles.labelStyle}
              multiline
              numberOfLines={4}
            />
          )}
          name="comments"
          defaultValue=""
        />

        <Controller
          control={control}
          rules={{
            required: {value: true, message: 'Category is required*'},
          }}
          render={({field: {onChange, onBlur, value}}) => (
            <>
              {errors?.type?.message && (
                <Text color={ERROR_COLOR} ml={12}>
                  {errors?.type?.message}
                </Text>
              )}
              <TouchableOpacity onPress={() => setCategoryDialog(true)}>
                <CustomInput
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value && value?.TITLE}
                  placeholder="Select Expense Category*"
                  editable={false}
                  rightIcon={{type: 'ant-design', name: 'down', size: 18}}
                  inputContainerStyle={leadStyles.inputContainerStyle}
                />
              </TouchableOpacity>
            </>
          )}
          name="type"
          defaultValue=""
        />
        <Controller
          control={control}
          rules={{
            required: {value: true, message: 'Expense date is required*'},
          }}
          render={({field: {onChange, onBlur, value}}) => (
            <>
              {errors?.expDate?.message && (
                <Text color={ERROR_COLOR} ml={12}>
                  {errors?.expDate?.message}
                </Text>
              )}
              <TouchableOpacity onPress={() => setOpenFromDatePicker(true)}>
                <CustomInput
                  onChangeText={onChange}
                  onBlur={onBlur}
                  value={value && dayjs(value).format('YYYY-MM-DD')}
                  editable={false}
                  placeholder="Expense Date*"
                  inputContainerStyle={leadStyles.inputContainerStyle}
                  rightIcon={{
                    type: 'ant-design',
                    name: 'calendar',
                    size: 18,
                    color: GRAY_COLOR,
                  }}
                />
              </TouchableOpacity>
            </>
          )}
          name="expDate"
          defaultValue=""
        />

        <CustomButton
          title="Submit"
          buttonStyle={{backgroundColor: THEME_COLOR}}
          onPress={handleSubmit(onSubmit)}
          loading={isAddingExpense}
        />

        <SingleSelectDialog2
          visible={staffDialog}
          toggle={toggleStaffDialog}
          data={staffListData?.staffs}
          setValue={data => setValue('staff', data)}
          title={'Staff'}
          name_title={'NAME'}
        />

        <DateTimePickerModal
          isVisible={openFromDatePicker}
          mode="date"
          onConfirm={res => {
            setOpenFromDatePicker(false);
            setValue('expDate', res);
          }}
          onCancel={() => {
            setOpenFromDatePicker(false);
          }}
          is24Hour={true}
          timePickerModeAndroid="clock"
        />

        <SingleSelectDialog2
          visible={categoryDialog}
          toggle={toggleCategoryDialog}
          data={categoryData}
          setValue={data => setValue('type', data)}
          title={'Category'}
          name_title={'TITLE'}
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
export default EditExpenseScreen;
