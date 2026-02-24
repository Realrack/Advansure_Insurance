import React, {useEffect, useState} from 'react';
import BaseView from '../../../components/baseView';
import BackButton from '../../../components/backButton';
import {useQuery} from '@tanstack/react-query';
import {apis} from '../../../service/api';
import {STORAGE_KEYS, getData} from '../../../service/local_storage';
import {Controller, useForm} from 'react-hook-form';
import {ScrollView, StyleSheet, TouchableOpacity} from 'react-native';
import Text from '../../../components/customText';
import {ERROR_COLOR, GRAY_COLOR, THEME_COLOR, appStyles} from '../../../theme';
import CustomInput from '../../../components/customInput';
import DatePicker from 'react-native-modal-datetime-picker';
import dayjs from 'dayjs';
import {
  MultiSelectDialog2,
  SingleSelectDialog,
} from '../../../components/staffSelectDialog';

const AddNewMeetingScreen = () => {
  const [loginData, setLoginData] = useState(null);
  const [MeetingData] = useState({
    name: null,
    mobile: null,
    email: null,
    staffToAssign: null,
  });
  const {
    control,
    getValues,
    setValue,
    handleSubmit,
    formState: {errors},
  } = useForm({
    defaultValues: MeetingData,
  });

  useEffect(() => {
    getData(STORAGE_KEYS.LOGIN_DATA)
      .then(retrievedData => {
        if (retrievedData) {
          setLoginData(retrievedData);
        } else {
          console.warn('No data found');
        }
      })
      .catch(error => {
        console.error('Error retrieving data:', error);
      });
  }, []);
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

  const {data, isLoading, refetch} = useQuery({
    queryKey: ['MeetingCustomFields'],
    queryFn: async () => {
      const res = await apis.getMeetingFields(
        `getmeetingfields/${loginData?.company_id}`,
      );
      return res?.data?.data;
    },
    enabled: !!loginData,
  });

  return (
    <BaseView>
      <BackButton title={'Create New Meeting'} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.contentContainerStyle}>
        <Controller
          control={control}
          rules={{
            required: {value: true, message: 'Name is required*'},
          }}
          render={({field: {onChange, onBlur, value}}) => (
            <>
              {errors?.name?.message && (
                <Text color={ERROR_COLOR} ml={12}>
                  {errors?.name?.message}
                </Text>
              )}
              <CustomInput
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                placeholder="Name*"
                inputContainerStyle={styles.inputContainerStyle}
                labelStyle={styles.labelStyle}
              />
            </>
          )}
          name="name"
          defaultValue=""
        />
        <Controller
          control={control}
          rules={{
            required: {value: true, message: 'Moblile number is required*'},
          }}
          render={({field: {onChange, onBlur, value}}) => (
            <>
              {errors?.mobile?.message && (
                <Text color={ERROR_COLOR} ml={12}>
                  {errors?.mobile?.message}
                </Text>
              )}
              <CustomInput
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                placeholder="Mobile*"
                label="Mobile*"
                keyboardType="numeric"
                maxLength={10}
                inputContainerStyle={styles.inputContainerStyle}
                labelStyle={styles.labelStyle}
              />
            </>
          )}
          name="mobile"
          defaultValue=""
        />
        {data?.length > 0 && (
          <Text style={appStyles.subTitle} ml={12} mb={12}>
            Custom Fields
          </Text>
        )}
        {data?.map(item =>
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
                    style={styles.containerStyle}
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
                      inputContainerStyle={styles.inputContainerStyle}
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
                  style={styles.conFlex}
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
                    inputContainerStyle={styles.inputContainerStyle}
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
      </ScrollView>
      {data
        ?.filter(item => item?.FIELD_TYPE === 'select')
        .map(item => (
          <SingleSelectDialog
            key={item?.ID}
            visible={dialogStates[item?.SLUG] || false}
            toggle={() => toggleDialog(item?.SLUG)}
            data={item?.FIELD_VALUES?.split('\r\n')}
            setValue={d => setValue(item?.SLUG, d)}
            title={item?.FIELD_NAME}
          />
        ))}
      {data
        ?.filter(item => item?.FIELD_TYPE === 'multiselect')
        .map(item => (
          <MultiSelectDialog2
            key={item?.ID}
            visible={dialogStates[item?.SLUG] || false}
            toggle={() => toggleDialog(item?.SLUG)}
            data={item?.FIELD_VALUES?.split('\r\n')}
            setValue={d => setValue(item?.SLUG, d?.map(v => v)?.join(', '))}
            setSelectedValue={d => handleMultiSelectDialogChange(item?.SLUG, d)}
            selectedValue={multiSelectDialogSelectedValues[item?.SLUG] || []}
            title={item?.FIELD_NAME}
          />
        ))}

      {data
        ?.filter(item => item?.FIELD_TYPE === 'datepicker')
        .map(item => (
          <DatePicker
            key={item?.ID}
            modal
            mode={'date'}
            // open={dialogStates[item?.SLUG] || false}
            isVisible={dialogStates[item?.SLUG] || false}
            date={new Date()}
            onConfirm={res => {
              toggleDialog(item?.SLUG);
              setValue(item?.SLUG, dayjs(res).format('YYYY-MM-DD'));
            }}
            onCancel={() => {
              toggleDialog(item?.SLUG);
            }}
            title={`Select ${item?.FIELD_NAME}`}
          />
        ))}
    </BaseView>
  );
};
const styles = StyleSheet.create({
  contentContainerStyle: {
    flexGrow: 1,
    marginHorizontal: 12,
  },
  inputContainerStyle: {
    borderWidth: 1,
  },
  conFlex: {
    flex: 1,
  },
});
export default AddNewMeetingScreen;
