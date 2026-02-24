import {View, StyleSheet, ScrollView} from 'react-native';
import React, {useState} from 'react';
import BaseView from '../../../../components/baseView';
import BackButton from '../../../../components/backButton';
import {Controller, useForm} from 'react-hook-form';
import CustomInput from '../../../../components/customInput';
import {appStyles} from '../../../../theme';
import {StaffSelectDialog} from '../../../../components/staffSelectDialog';
import {TouchableOpacity} from 'react-native';
import CustomButton from '../../../../components/customButton';

export const StaffData = [
  'Ashish',
  'Rohit',
  'Himanshu',
  'Shabana',
  'Manu',
  'Sahil',
  'Salmaan',
];

export const SourceData = [
  'IndiaMart for All',
  'Demo',
  'Facebook',
  'IndiaMart',
  'Jaipur',
  'Referral',
  'Site visit',
  'SMS',
  'Visiting Card',
];
export const StatusData = [
  'Converted',
  'Drop Lead',
  'New Lead',
  'Busy',
  'Call Switch Off',
  'Follow up',
  'Positive Lead',
  'Ringing',
];
export const FinancialYear = [
  '2022-2023',
  '2021-2022',
  '2020-2021',
  '2019-2020',
  '2018-2019',
  '2017-2018',
  '2016-2017',
  '2015-2016',
  '2014-2015',
];

const AddProjectScreen = () => {
  const [ProjectData] = useState({
    staffToAssign: null,
    projectName: '',
    projectType: '',
    flats: '',
    bhk: '',
    size: '',
    rate: '',
    possession: '',
    status: '',
    builder: '',
    address: '',
  });
  const {control, setValue} = useForm({
    defaultValues: ProjectData,
  });

  const [selectedStaff, setSelectedStaff] = useState([]);
  const [staffDialog, setStaffDialog] = useState(false);
  const toggleStaffDialog = () => setStaffDialog(!staffDialog);

  return (
    <BaseView>
      <BackButton title={'Add Project'} />
      <ScrollView contentContainerStyle={appStyles.scrollStyle}>
        <Controller
          control={control}
          rules={{
            required: true,
          }}
          render={({field: {onChange, onBlur, value}}) => (
            <TouchableOpacity onPress={() => setStaffDialog(true)}>
              <CustomInput
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                editable={false}
                placeholder="Staff To Assign"
                label="Staff To Assign"
                rightIcon={{type: 'ant-design', name: 'down', size: 18}}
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
          render={({field: {onChange, onBlur, value, onFocus}}) => (
            <CustomInput
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
              placeholder="Project Name"
              inputContainerStyle={styles.inputContainerStyle}
              label="Project's Name"
            />
          )}
          name="projectName"
          defaultValue=""
        />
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
              placeholder="Project Type"
              label="Project Type"
              inputContainerStyle={styles.inputContainerStyle}
            />
          )}
          name="projectType"
          defaultValue=""
        />

        <View style={appStyles.row}>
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
                placeholder="Flats"
                containerStyle={styles.containerStyle}
                inputContainerStyle={styles.inputContainerStyle}
                label="Flats"
              />
            )}
            name="flats"
            defaultValue=""
          />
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
                placeholder="BHK"
                label="BHK"
                inputContainerStyle={styles.inputContainerStyle}
                containerStyle={styles.containerStyle}
              />
            )}
            name="bhk"
            defaultValue=""
          />
        </View>

        <View style={appStyles.row}>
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
                placeholder="Size (Area)"
                label="Size (Area)"
                inputContainerStyle={styles.inputContainerStyle}
                containerStyle={styles.containerStyle}
              />
            )}
            name="size"
            defaultValue=""
          />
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
                placeholder="Rate"
                label="Rate"
                inputContainerStyle={styles.inputContainerStyle}
                containerStyle={styles.containerStyle}
              />
            )}
            name="rate"
            defaultValue=""
          />
        </View>

        <View style={appStyles.row}>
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
                placeholder="Possession"
                label="Possession"
                inputContainerStyle={styles.inputContainerStyle}
                containerStyle={styles.containerStyle}
              />
            )}
            name="possession"
            defaultValue=""
          />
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
                placeholder="Status"
                label="Status"
                inputContainerStyle={styles.inputContainerStyle}
                containerStyle={styles.containerStyle}
              />
            )}
            name="status"
            defaultValue=""
          />
        </View>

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
              placeholder="Builder"
              label="Builder"
              inputContainerStyle={styles.inputContainerStyle}
            />
          )}
          name="builder"
          defaultValue=""
        />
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
              placeholder="Address..."
              label="Address..."
              multiline
              inputContainerStyle={styles.inputContainerStyle}
              numberOfLines={4}
            />
          )}
          name="address"
          defaultValue=""
        />

        <CustomButton title="Submit" />
        <StaffSelectDialog
          visible={staffDialog}
          toggle={toggleStaffDialog}
          data={StaffData}
          setValue={setValue}
          setSelectedValue={setSelectedStaff}
          // loading={loading}
        />
      </ScrollView>
    </BaseView>
  );
};

const styles = StyleSheet.create({
  inputContainerStyle: {
    borderWidth: 1,
  },
  containerStyle: {
    flex: 1,
  },
});

export default AddProjectScreen;
