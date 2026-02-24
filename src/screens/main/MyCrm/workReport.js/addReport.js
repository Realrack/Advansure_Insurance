import React, {useState} from 'react';
import {StyleSheet, ScrollView} from 'react-native';
import BaseView from '../../../../components/baseView';
import BackButton from '../../../../components/backButton';
import CustomInput from '../../../../components/customInput';
import CustomButton from '../../../../components/customButton';
import {Controller, useForm} from 'react-hook-form';
import {ERROR_COLOR, THEME_COLOR, appStyles} from '../../../../theme';
import {useNavigation} from '@react-navigation/native';
import {useAppStore} from '../../../../store/useAppStore';
import {apis} from '../../../../service/api';
import {useMutation} from '@tanstack/react-query';
import {showErrorToast, showSuccessToast} from '../../../../utils/ToastManager';
import Text from '../../../../components/customText';
import {TouchableOpacity} from 'react-native';
import {ICON_ORIGIN} from '../../../../constants';
import DocumentPicker, {types} from 'react-native-document-picker';
import {ROUTES} from '../../../../navigation/routes';

const AddWorkReportScreen = () => {
  const navigation = useNavigation();
  const userId = useAppStore(s => s.userId);
  const vendorId = useAppStore(s => s.vendorId);
  const [file, setFile] = useState(null);
  const [ProjectData] = useState({
    content: null,
    file: null,
  });
  const {
    control,
    getValues,
    setValue,
    handleSubmit,
    formState: {errors},
  } = useForm({
    defaultValues: ProjectData,
  });

  const _onOpen = async () => {
    return DocumentPicker.pick({
      type: [types.images, types.pdf],
    }).then(res => {
      if (res?.length > 0) {
        if (res[0].size > 5000000) {
          showErrorToast("Can't select more then 5 MB");
        } else {
          setValue('file', res[0]);
          setFile(res[0]);
        }
      }
    });
  };

  const {mutate: addReporting, isPending: isAddingReport} = useMutation({
    mutationFn: async payload => {
      const res = await apis.addWorkReport(payload);
      return res.data;
    },
    onSuccess: data => {
      if (data?.type === 'success') {
        showSuccessToast(data?.message);
        navigation.navigate(ROUTES.PROFILE_SCREEN);
      } else {
        showErrorToast(data?.message);
      }
    },
  });

  const onSubmit = () => {
    const fieldData = getValues();
    const formData = new FormData();
    formData.append('VENDOR_ID', vendorId);
    formData.append('STAFF_ID', userId);
    formData.append('CONTENT', fieldData?.content);
    {
      file &&
        formData.append('reportimg', {
          uri: file?.uri,
          name: file?.name,
          type: file?.type,
        });
    }

    addReporting(formData);
  };

  return (
    <BaseView>
      <BackButton
        title={'Add your report'}
        titleColor={THEME_COLOR}
        iconColor={THEME_COLOR}
      />
      <ScrollView
        contentContainerStyle={appStyles.scrollStyle}
        keyboardShouldPersistTaps="handled">
        <Controller
          control={control}
          rules={{
            required: {
              value: true,
              message: 'Report description is required!',
            },
          }}
          render={({field: {onChange, onBlur, value, ref}}) => (
            <>
              {errors?.content?.message && (
                <Text color={ERROR_COLOR} ml={12}>
                  {errors?.content?.message}
                </Text>
              )}
              <CustomInput
                ref={ref}
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                placeholder="Your Report description"
                // label="Your Report description"
                multiline
                numberOfLines={8}
                labelStyle={styles.labelStyle}
                inputContainerStyle={styles.inputContainerStyle}
              />
            </>
          )}
          name="content"
          defaultValue=""
        />
        <Controller
          control={control}
          rules={{
            required: false,
          }}
          render={({field: {onChange, onBlur, value, ref}}) => (
            <TouchableOpacity onPress={_onOpen}>
              <CustomInput
                ref={ref}
                onBlur={onBlur}
                onChangeText={onChange}
                value={value?.name}
                editable={false}
                placeholder="Add file (image/pdf)"
                rightIcon={{
                  type: ICON_ORIGIN.MATERIAL,
                  name: 'attach-file',
                  size: 18,
                }}
                multiline
                inputContainerStyle={styles.inputContainerStyle}
              />
            </TouchableOpacity>
          )}
          name="file"
          defaultValue=""
        />
        <CustomButton
          title="Submit"
          buttonStyle={{backgroundColor: THEME_COLOR}}
          onPress={handleSubmit(onSubmit)}
          loading={isAddingReport}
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
export default AddWorkReportScreen;
