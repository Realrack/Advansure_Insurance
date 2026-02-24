import React, {useEffect, useState} from 'react';
import BaseView from '../../../../components/baseView';
import BackButton from '../../../../components/backButton';
import {ERROR_COLOR, THEME_COLOR, appStyles} from '../../../../theme';
import {Controller, useForm} from 'react-hook-form';
import {ScrollView, StyleSheet, TouchableOpacity} from 'react-native';
import CustomInput from '../../../../components/customInput';
import {GroupSelectDialog} from '../../../../components/staffSelectDialog';
import {View} from 'react-native';
import CustomButton from '../../../../components/customButton';
import {useCrmStore} from '../../../../store/useCrmStore';
import Loader from '../../../../components/loader';
import {STATUS} from '../../../../constants';
import UseStatusCheck from '../../../../constants/UseStatusCheck';
import {useNavigation, useRoute} from '@react-navigation/native';
import Text from '../../../../components/customText';

const EditItemScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {loginData, itemData} = route.params;
  const [ItemData] = useState({
    title: itemData?.TITLE,
    description: itemData?.DESCRIPTION,
    price: itemData?.RATE,
    tax: itemData?.TAX1,
    group: null,
  });
  const {
    control,
    setValue,
    getValues,
    handleSubmit,
    setFocus,
    formState: {errors},
  } = useForm({
    defaultValues: ItemData,
  });
  const [selectedGroup, setSelectedGroup] = useState([]);
  const [groupDialog, setGroupDialog] = useState(false);
  const toggleGroupDialog = () => setGroupDialog(!groupDialog);
  const getAllItemGroups = useCrmStore(s => s.getAllItemGroups);
  const itemsGroupsData = useCrmStore(s => s.itemsGroupsData);
  const getItemGroupStatus = useCrmStore(s => s.getItemGroupStatus);

  useEffect(() => {
    if (loginData) {
      getAllItemGroups({
        VENDOR_ID: loginData?.company_id,
      }).then(res => {
        const tempArr = res?.data?.data?.filter(
          i => i.TITLE === itemData?.GROUP_NAME,
        );
        setValue('group', tempArr[0]);
      });
    }
  }, [loginData]);
  const editSaleItem = useCrmStore(s => s.editSaleItem);
  const editItemStatus = useCrmStore(s => s.editItemStatus);

  const onSubmit = () => {
    const data = getValues();
    editSaleItem({
      VENDOR_ID: loginData?.company_id,
      ID: itemData?.ID,
      TITLE: data?.title,
      PRICE: data?.price,
      GROUP_ID: data?.group?.ID,
      DESCRIPTION: data?.description,
      TAX1: data?.tax,
      UNIT: '1',
    });
  };

  UseStatusCheck({
    status: editItemStatus,
    onSuccess: () => {
      navigation.goBack();
    },
    onError: () => {},
  });
  return (
    <BaseView>
      <Loader loading={getItemGroupStatus === STATUS.FETCHING} />
      <BackButton
        title={'Edit Item'}
        iconColor={THEME_COLOR}
        titleColor={THEME_COLOR}
      />
      <ScrollView contentContainerStyle={appStyles.scrollStyle}>
        <Controller
          control={control}
          rules={{
            required: {value: true, message: 'Group is required*'},
          }}
          render={({field: {onChange, onBlur, value, ref}}) => (
            <TouchableOpacity onPress={() => setGroupDialog(true)}>
              {errors?.group?.message && (
                <Text color={ERROR_COLOR} ml={12}>
                  {errors?.group?.message}
                </Text>
              )}
              <CustomInput
                onBlur={onBlur}
                onChangeText={onChange}
                ref={ref}
                value={value?.TITLE}
                editable={false}
                placeholder="Group*"
                rightIcon={{type: 'ant-design', name: 'down', size: 18}}
                inputContainerStyle={styles.inputContainerStyle}
              />
            </TouchableOpacity>
          )}
          name="group"
          defaultValue=""
        />
        <Controller
          control={control}
          rules={{
            required: {value: true, message: 'Title is required*'},
          }}
          render={({field: {onChange, onBlur, value, ref}}) => (
            <>
              {errors?.title?.message && (
                <Text color={ERROR_COLOR} ml={12}>
                  {errors?.title?.message}
                </Text>
              )}
              <CustomInput
                onBlur={onBlur}
                onChangeText={onChange}
                ref={ref}
                value={value}
                placeholder="Title*"
                label="Title*"
                labelStyle={styles.labelStyle}
                inputContainerStyle={styles.inputContainerStyle}
                returnKeyType="next"
                onSubmitEditing={() => {
                  setFocus('description');
                }}
              />
            </>
          )}
          name="title"
          defaultValue=""
        />
        <Controller
          control={control}
          rules={{
            required: {value: true, message: 'Description is required*'},
          }}
          render={({field: {onChange, onBlur, value, ref}}) => (
            <>
              {errors?.description?.message && (
                <Text color={ERROR_COLOR} ml={12}>
                  {errors?.description?.message}
                </Text>
              )}
              <CustomInput
                onBlur={onBlur}
                onChangeText={onChange}
                ref={ref}
                value={value}
                placeholder="Description..."
                label="Description"
                labelStyle={styles.labelStyle}
                inputContainerStyle={styles.inputContainerStyle}
                multiline
                numberOfLines={4}
                returnKeyType="next"
                onSubmitEditing={() => {
                  setFocus('price');
                }}
              />
            </>
          )}
          name="description"
          defaultValue=""
        />
        <View style={appStyles.rowSpread}>
          <Controller
            control={control}
            rules={{
              required: {value: true, message: 'Price is required*'},
            }}
            render={({field: {onChange, onBlur, value, ref}}) => (
              <View style={{flex: 1}}>
                {errors?.price?.message && (
                  <Text color={ERROR_COLOR} ml={12}>
                    {errors?.price?.message}
                  </Text>
                )}
                <CustomInput
                  onBlur={onBlur}
                  onChangeText={onChange}
                  ref={ref}
                  value={value}
                  placeholder="Price*"
                  label="Price*"
                  labelStyle={styles.labelStyle}
                  inputContainerStyle={styles.inputContainerStyle}
                  containerStyle={styles.containerStyle}
                  keyboardType="numeric"
                  returnKeyType="next"
                  onSubmitEditing={() => {
                    setFocus('tax');
                  }}
                />
              </View>
            )}
            name="price"
            defaultValue=""
          />

          <Controller
            control={control}
            rules={{
              required: false,
            }}
            render={({field: {onChange, onBlur, value, ref}}) => (
              <CustomInput
                onBlur={onBlur}
                onChangeText={onChange}
                ref={ref}
                value={value}
                placeholder="Tax"
                label="Tax"
                keyboardType="numeric"
                labelStyle={styles.labelStyle}
                inputContainerStyle={styles.inputContainerStyle}
                containerStyle={styles.containerStyle}
              />
            )}
            name="tax"
            defaultValue=""
          />
        </View>
        <CustomButton
          title={'Submit'}
          buttonStyle={{backgroundColor: THEME_COLOR}}
          onPress={handleSubmit(onSubmit)}
          loading={editItemStatus === STATUS.FETCHING}
        />
      </ScrollView>
      <GroupSelectDialog
        visible={groupDialog}
        toggle={toggleGroupDialog}
        data={itemsGroupsData}
        setValue={setValue}
        setSelectedValue={setSelectedGroup}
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

export default EditItemScreen;
