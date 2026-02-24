import React, {useState} from 'react';
import {View, StyleSheet, TouchableOpacity} from 'react-native';
import {useMutation} from '@tanstack/react-query';
import {useNavigation} from '@react-navigation/native';
import {apis} from '../service/api';
import {showErrorToast, showSuccessToast} from '../utils/ToastManager';
import CustomInput from './customInput';
// import {MultiStaffSelectDialog} from './selectDialog';
import CustomButton from './customButton';
import {CheckBox} from '@rneui/themed';
import {appStyles, PRIMARY_SEMIBOLD, THEME_COLOR} from '../theme';
import {size} from 'lodash';
import {MultiStaffSelectDialog} from './staffSelectDialog';

const AddNotificationForm = ({staffData, loginData}) => {
  const navigation = useNavigation();
  const [staff, setStaff] = useState([]);
  const [notice, setNotice] = useState(null);
  const [staffDialog, setStaffDialog] = useState(false);
  const toggleStaffDialog = () => setStaffDialog(!staffDialog);
  const [selectedOption, setSelectedOption] = useState('all');
  const handleSelectOption = option => {
    setSelectedOption(option);
  };
  const {mutate: sendNotification, isPending: isSending} = useMutation({
    mutationFn: async payload => {
      const res = await apis.sendNotification(payload);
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
  const onSubmit = () => {
    if (selectedOption === 'individual' && size(staff) == 0) {
      showErrorToast('Staff is required!');
    } else if (!notice || !notice?.trim()) {
      showErrorToast('Notice is required');
    } else {
      const params = {
        sender_id: loginData?.employer_id,
        is_all: selectedOption === 'all' ? '1' : '0',
        massage: notice,
        receiver_id:
          selectedOption === 'all'
            ? staffData?.map(i => i?.employer_id)
            : staff?.map(i => i?.employer_id),
      };

      sendNotification(params);
    }
  };
  return (
    <>
      <View style={styles.container}>
        <View
          style={{
            ...appStyles.row,
            justifyContent: 'space-evenly',
            marginBottom: 20,
          }}>
          <CheckBox
            title="All Staff"
            checkedIcon="dot-circle-o"
            checkedColor={THEME_COLOR}
            uncheckedIcon="circle-o"
            checked={selectedOption === 'all'}
            onPress={() => handleSelectOption('all')}
            containerStyle={{backgroundColor: 'transparent'}}
            textStyle={{fontFamily: PRIMARY_SEMIBOLD, fontSize: 18}}
          />
          <CheckBox
            title="Choose Staff"
            checkedIcon="dot-circle-o"
            checkedColor={THEME_COLOR}
            uncheckedIcon="circle-o"
            checked={selectedOption === 'individual'}
            onPress={() => handleSelectOption('individual')}
            containerStyle={{backgroundColor: 'transparent'}}
            textStyle={{fontFamily: PRIMARY_SEMIBOLD, fontSize: 18}}
          />
        </View>
        {selectedOption === 'individual' ? (
          <TouchableOpacity onPress={toggleStaffDialog}>
            <CustomInput
              value={staff.map(s => s.employer_name).join(', ')}
              editable={false}
              placeholder="Staff"
              rightIcon={{
                type: 'ionicon',
                name: 'chevron-down-sharp',
                size: 18,
              }}
              multiline
              inputContainerStyle={styles.inputContainerStyle}
            />
          </TouchableOpacity>
        ) : null}
        <CustomInput
          onChangeText={txt => {
            setNotice(txt);
          }}
          value={notice}
          placeholder="Notice"
          inputContainerStyle={styles.inputContainerStyle}
          multiline
          numberOfLines={4}
        />
        <CustomButton title={'Submit'} onPress={onSubmit} loading={isSending} />
      </View>
      <MultiStaffSelectDialog
        visible={staffDialog}
        toggle={toggleStaffDialog}
        data={staffData}
        setSelectedValue={setStaff}
        selectedValue={staff}
        title={'Staff'}
      />
    </>
  );
};
const styles = StyleSheet.create({
  container: {
    margin: 12,
    marginTop: 32,
    flex: 1,
  },
  inputContainerStyle: {
    borderWidth: 1,
  },
  pickContainer: {
    flex: 1,
  },
});
export default AddNotificationForm;
