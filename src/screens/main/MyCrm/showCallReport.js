import React, {useEffect, useState} from 'react';
import {StyleSheet, View, FlatList, RefreshControl} from 'react-native';
import BaseView from '../../../components/baseView';
import BackButton from '../../../components/backButton';
import Text from '../../../components/customText';
import {
  BACKGROUNDCOLOR,
  BLACK,
  ERROR_COLOR,
  GRAY_COLOR,
  SUCCESS_COLOR,
  THEME_COLOR,
  WARNING_COLOR,
  WHITE,
  appStyles,
} from '../../../theme';
import {useQuery} from '@tanstack/react-query';
import {apis} from '../../../service/api';
import {useAppStore} from '../../../store/useAppStore';
import {CardItem} from '../../../components/cardItem';
import {leadStyles} from './Leads/myLeads';
import dayjs from 'dayjs';
import CustomInput from '../../../components/customInput';
import {TouchableOpacity} from 'react-native';
import {Controller, useForm} from 'react-hook-form';
import {Modal} from 'react-native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import {StaffSelectDialog} from '../../../components/staffSelectDialog';
import {Badge, Icon} from '@rneui/themed';
import Loader from '../../../components/loader';

const ReportCard = ({item}) => {
  return (
    <View style={styles.card}>
      <Text ta={'center'} style={{...appStyles.subTitle, color: SUCCESS_COLOR}}>
        {item?.NAME}
      </Text>
      <CardItem
        placeholder={'Duration'}
        value={`${item?.TOTAL_DURATION} hrs`}
        placeholderColor={THEME_COLOR}
        valueColor={BLACK}
      />
      <CardItem
        placeholder={'Total Calls'}
        value={item?.TOTAL_CALLS}
        placeholderColor={THEME_COLOR}
        valueColor={BLACK}
      />
    </View>
  );
};

const ShowCallReportScreen = () => {
  const vendorId = useAppStore(s => s.vendorId);
  const userId = useAppStore(s => s.userId);
  const isTeamLeader = useAppStore(s => s.isTeamLeader);
  const [refreshing, setRefreshing] = useState(false); // Added refreshing state
  const [openFromDatePicker, setOpenFromDatePicker] = useState(false);
  const [openToDatePicker, setOpenToDatePicker] = useState(false);
  const [visible, setVisible] = useState(false);
  const [refresh, setRefresh] = useState(null);
  const [selectedStaff, setSelectedStaff] = useState([]);
  const [staffDialog, setStaffDialog] = useState(false);
  const toggleStaffDialog = () => setStaffDialog(!staffDialog);
  const [selectedFilterCount, setSelectedFilterCount] = useState(0);

  const [FilterData] = useState({
    staffToAssign: null,
    fromDate: null,
    toDate: null,
  });
  const {control, setValue, getValues} = useForm({
    defaultValues: FilterData,
  });

  const {data: staffListData, isLoading: staffLoading} = useQuery({
    queryKey: ['StaffListData'],
    queryFn: async () => {
      const res = await apis.getAllStaff({
        VENDOR_ID: vendorId,
        STAFF_ID: userId,
      });
      return res?.data?.data;
    },
    enabled: !!(vendorId && userId),
  });

  const {data, isLoading, refetch} = useQuery({
    queryKey: ['StaffCallReportData'],
    queryFn: async () => {
      const fieldData = getValues();
      try {
        const res = await apis.getStaffCallReport({
          VENDOR_ID: vendorId,
          DATE: fieldData?.fromDate
            ? dayjs(fieldData?.fromDate).format('YYYY-MM-DD')
            : dayjs(new Date()).format('YYYY-MM-DD'),

          DATE2: fieldData?.toDate
            ? dayjs(fieldData?.toDate).format('YYYY-MM-DD')
            : dayjs(new Date()).format('YYYY-MM-DD'),
          STAFF_ID: userId,
          filter_staff: isTeamLeader ? fieldData?.staffToAssign?.ID : userId,
        });
        return res.data?.data;
      } catch (error) {
        throw new Error('Failed to fetch data');
      }
    },
    enabled: !!vendorId,
  });

  useEffect(() => {
    const fieldData = getValues();
    refetch();
    const filters = [
      fieldData?.staffToAssign,
      fieldData?.fromDate,
      fieldData?.toDate,
    ];
    const selectedCount = filters.reduce(
      (count, filter) => (filter ? count + 1 : count),
      0,
    );
    setSelectedFilterCount(selectedCount);
  }, [refresh]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refetch();
    } catch (error) {
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <BaseView>
      <Loader loading={isLoading || staffLoading || refreshing} />
      <BackButton title={'Call Report'} />
      <TouchableOpacity
        onPress={() => setVisible(true)}
        style={{
          ...appStyles.row,
          ...appStyles.shadow,
          backgroundColor: WHITE,
          position: 'absolute',
          top: 16,
          right: 16,
          padding: 4,
          borderRadius: 6,
          zIndex: 2,
        }}>
        <Text mr={10} style={appStyles.title} ml={10}>
          Filter
        </Text>
        <Icon
          size={25}
          name="filter-circle-outline"
          color={THEME_COLOR}
          type="ionicon"
        />
        <Badge
          value={selectedFilterCount.toString()} // Display the count as a string
          containerStyle={{
            position: 'absolute',
            top: -3,
            right: -3,
          }}
          badgeStyle={{backgroundColor: ERROR_COLOR}}
        />
      </TouchableOpacity>
      <View style={{height: 25}} />
      <FlatList
        showsVerticalScrollIndicator={false}
        refreshControl={
          // Added RefreshControl component
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        keyExtractor={item => item?.ID} // Changed key to keyExtractor
        numColumns={2}
        contentContainerStyle={{flexGrow: 1}}
        data={data?.staffs}
        style={{paddingHorizontal: 4}}
        renderItem={({item}) => <ReportCard item={item} />} // Corrected renderItem
      />
      <Modal
        animationType="slide"
        transparent={true}
        visible={visible}
        onRequestClose={() => setVisible(false)}>
        <TouchableOpacity
          style={leadStyles.modalContainer}
          onPress={() => setVisible(false)}>
          <TouchableOpacity style={leadStyles.modal} activeOpacity={1}>
            <View
              style={{
                ...appStyles.rowSpread,
                backgroundColor: BACKGROUNDCOLOR,
                padding: 12,
              }}>
              <Text style={appStyles.title}>Filters</Text>
              <View style={appStyles.rowSpread}>
                <TouchableOpacity
                  onPress={() => {
                    setValue('staffToAssign', null);
                    setValue('fromDate', null);
                    setValue('toDate', null);
                  }}>
                  <Text
                    color={WARNING_COLOR}
                    style={{...appStyles.subTitle, color: WARNING_COLOR}}
                    mr={10}>
                    Reset
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    setVisible(false);
                    setRefresh(!refresh);
                  }}>
                  <Text
                    style={{...appStyles.subTitle, color: SUCCESS_COLOR}}
                    ml={10}>
                    Apply Filter
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
            {isTeamLeader && (
              <View
                style={{
                  ...appStyles.row,
                  paddingHorizontal: 12,
                  marginTop: 20,
                }}>
                <Controller
                  control={control}
                  rules={{
                    required: true,
                  }}
                  render={({field: {onChange, onBlur, value}}) => (
                    <TouchableOpacity
                      style={leadStyles.containerStyle}
                      onPress={() => {
                        setStaffDialog(true);
                      }}>
                      <CustomInput
                        onBlur={onBlur}
                        onChangeText={onChange}
                        value={value?.NAME}
                        placeholder="Staff"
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
            )}

            <View
              style={{
                ...appStyles.rowSpread,
                paddingHorizontal: 12,
                marginTop: isTeamLeader ? 0 : 20,
              }}>
              <Controller
                control={control}
                rules={{
                  required: true,
                }}
                render={({field: {onChange, onBlur, value}}) => (
                  <TouchableOpacity
                    style={leadStyles.containerStyle}
                    onPress={() => {
                      setOpenFromDatePicker(true);
                    }}>
                    <CustomInput
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value && dayjs(value).format('YYYY-MM-DD')}
                      editable={false}
                      inputContainerStyle={leadStyles.inputContainerStyle}
                      containerStyle={{zIndex: 1}}
                      placeholder="From Date"
                      rightIcon={{
                        type: 'ant-design',
                        name: 'calendar',
                        size: 18,
                        color: GRAY_COLOR,
                      }}
                    />
                  </TouchableOpacity>
                )}
                name="fromDate"
                defaultValue=""
              />
              <Controller
                control={control}
                rules={{
                  required: true,
                }}
                render={({field: {onChange, onBlur, value}}) => (
                  <TouchableOpacity
                    style={leadStyles.containerStyle}
                    onPress={() => {
                      setOpenToDatePicker(true);
                    }}>
                    <CustomInput
                      value={value && dayjs(value).format('YYYY-MM-DD')}
                      placeholder="To Date"
                      editable={false}
                      containerStyle={{zIndex: 1}}
                      rightIcon={{
                        type: 'ant-design',
                        name: 'calendar',
                        size: 18,
                        color: GRAY_COLOR,
                      }}
                      inputContainerStyle={leadStyles.inputContainerStyle}
                    />
                  </TouchableOpacity>
                )}
                name="toDate"
                defaultValue=""
              />
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
      <DateTimePickerModal
        isVisible={openFromDatePicker}
        mode="date"
        onConfirm={res => {
          setOpenFromDatePicker(false);
          setValue('fromDate', res);
        }}
        onCancel={() => {
          setOpenFromDatePicker(false);
        }}
        is24Hour={true}
        timePickerModeAndroid="clock"
        maximumDate={new Date()}
      />

      <DateTimePickerModal
        isVisible={openToDatePicker}
        mode="date"
        onConfirm={res => {
          setOpenToDatePicker(false);
          setValue('toDate', res);
        }}
        onCancel={() => {
          setOpenToDatePicker(false);
        }}
        is24Hour={true}
        timePickerModeAndroid="clock"
        maximumDate={new Date()}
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
  card: {
    ...appStyles.shadow,
    flex: 1,
    backgroundColor: WHITE,
    padding: 4,
    borderRadius: 10,
    margin: 8,
  },
});

export default ShowCallReportScreen;
