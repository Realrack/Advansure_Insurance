import {useRoute} from '@react-navigation/native';
import React from 'react';
import {ScrollView, StyleSheet} from 'react-native';
import BaseView from '../../components/baseView';
import AddNotificationForm from '../../components/addNotificationForm';
import BackButton from '../../components/backButton';

const AddNotification = () => {
  const route = useRoute();
  const {loginData, staffData} = route.params;
  return (
    <BaseView>
      <BackButton title={'Add Notification'} />
      {/* <Loader loading={isFetchingClasses || isFetchingSection} /> */}
      <ScrollView
        contentContainerStyle={styles.scrollContainerStyle}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <AddNotificationForm staffData={staffData} loginData={loginData} />
      </ScrollView>
    </BaseView>
  );
};

const styles = StyleSheet.create({
  scrollContainerStyle: {
    flexGrow: 1,
  },
});

export default AddNotification;
