/* eslint-disable react-hooks/exhaustive-deps */
import React, {useCallback, useEffect, useRef, useState} from 'react';
import BaseView from '../../../../components/baseView';
import Text from '../../../../components/customText';
import {TouchableOpacity, View} from 'react-native';
import {
  BACKGROUNDCOLOR,
  ERROR_COLOR,
  GRAY_COLOR,
  PRIMARY,
  SECONDARY,
  SUCCESS_COLOR,
  THEME_COLOR,
  WARNING_COLOR,
  appStyles,
} from '../../../../theme';
import {ScrollView} from 'react-native';
import {Badge, Icon, SearchBar} from '@rneui/themed';
import {Modal} from 'react-native';
import CustomInput from '../../../../components/customInput';
import Loader from '../../../../components/loader';
import dayjs from 'dayjs';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import {RenderEmptyData} from '../../../../components/renderEmptyData';
import {leadStyles} from './myLeads';
import BackButton from '../../../../components/backButton';
import {LeadCard} from '../../../../components/leadCard';
import {useFocusEffect, useRoute} from '@react-navigation/native';
import {useAppStore} from '../../../../store/useAppStore';
import {useQuery} from '@tanstack/react-query';
import {apis} from '../../../../service/api';
import Searchbar from '../../../../components/searchbarComponent';
import {Controller, get, useForm} from 'react-hook-form';
import {StaffSelectDialog} from '../../../../components/staffSelectDialog';

const LeadFollowupsScreen = () => {
  const route = useRoute();
  const {staffListData, leadStatusListData, leadSourceListData} = route?.params;
  const isAdmin = useAppStore(s => s.isAdmin);
  const isTeamLeader = useAppStore(s => s.isTeamLeader);
  const vendorId = useAppStore(s => s.vendorId);
  const firstTimeRef = React.useRef(true);
  const userId = useAppStore(s => s.userId);
  const [searchStrings, setSearchStrings] = useState(null);
  const [modalVisible, setModalVisible] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filterDate, setFilterDate] = useState(null);
  const [submit, setSubmit] = useState(false);
  const [openDatePicker, setOpenDatePicker] = useState(false);
  const scrollViewRef = useRef();
  const [done, setDone] = useState(false);
  const [selectedFilterCount, setSelectedFilterCount] = useState(0);
  const [latestRecords, setLatestRecord] = useState(null);
  const controllerRef = useRef(new AbortController());

  const [FilterData] = useState({
    staffToAssign: null,
  });
  const {control, setValue, getValues} = useForm({
    defaultValues: FilterData,
  });

  const [selectedStaff, setSelectedStaff] = useState([]);
  const [staffDialog, setStaffDialog] = useState(false);
  const toggleStaffDialog = () => setStaffDialog(!staffDialog);
  useFocusEffect(
    useCallback(() => {
      // Create a new AbortController when the screen is focused
      if (firstTimeRef.current) {
        firstTimeRef.current = false;
      } else {
        controllerRef.current = new AbortController();
      }
      return () => {
        // Abort request when screen is unfocused
        controllerRef.current.abort();
      };
    }, [currentPage, submit, done]),
  );
  const handlePageChange = newPage => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      scrollViewRef.current.scrollTo({x: 0, y: 0, animated: true});
    }
  };
  const handleFirstPage = () => {
    handlePageChange(1);
  };
  const handleLastPage = () => {
    handlePageChange(totalPages);
  };

  const {
    data: leadFollowUpData,
    isLoading: isTodayLeadLoading,
    refetch: refetchTodayLeads,
  } = useQuery({
    queryKey: ['GetTodayLeads'],
    queryFn: async () => {
      const res = await apis.getLeadFollowUps(
        {
          VENDOR_ID: vendorId,
          filter_staff: getValues('staffToAssign')?.ID,
          STAFF_ID: userId,
          start: (currentPage - 1) * 10,
          search: {value: searchStrings},
          filter_related_to: 'leads',
          filter_date_reminder: filterDate
            ? dayjs(filterDate).format('YYYY-MM-DD')
            : dayjs().format('YYYY-MM-DD'),
        },
        controllerRef.current.signal,
      );
      setTotalPages(
        res?.data?.recordsFiltered === 0
          ? 1
          : Math.ceil(res?.data?.recordsFiltered / 10),
      );
      return res.data?.data;
    },
    enabled: !!(vendorId && userId && controllerRef.current.signal),
    onCancel: () => {
      controllerRef.current.abort();
    },
  });
  useFocusEffect(
    React.useCallback(() => {
      if (firstTimeRef.current) {
        firstTimeRef.current = false;
      } else {
        const fieldData = getValues();
        refetchTodayLeads();
        const filters = [filterDate, fieldData?.staffToAssign];
        const selectedCount = filters.reduce(
          (count, filter) => (filter ? count + 1 : count),
          0,
        );
        setSelectedFilterCount(selectedCount);
      }
      return () => {
        controllerRef.current.abort();
      };
    }, [submit, currentPage, refetchTodayLeads, controllerRef, done]),
  );

  useEffect(() => {
    handlePageChange(1);
  }, [done, submit]);

  useEffect(() => {
    if (leadFollowUpData) {
      const uniqueData = {};

      // Loop through the API response and store data in the uniqueData object
      leadFollowUpData?.forEach(item => {
        const id = item.ID;

        // Check if the ID is not in the uniqueData object
        if (!uniqueData[id]) {
          // If not, add the data with this ID to the uniqueData object
          uniqueData[id] = item;
        }
      });

      // Convert the values of the uniqueData object back to an array
      const uniqueArray = Object.values(uniqueData);
      setLatestRecord(uniqueArray);
    }
  }, [leadFollowUpData]);

  return (
    <BaseView>
      <Loader loading={isTodayLeadLoading} />
      <BackButton title={'Today Follow Ups'} />

      <Searchbar
        value={searchStrings}
        badgeValue={selectedFilterCount}
        onChangeText={txt => setSearchStrings(txt)}
        isAlsoFilter
        onClickFiter={() => setModalVisible(true)}
        Placeholder="Search Leads"
        onEndEditing={() => {
          setSubmit(!submit);
        }}
        onClear={() => {
          setSubmit(!submit);
        }}
      />
      <RenderEmptyData myData={latestRecords} textColor={THEME_COLOR} />
      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={appStyles.scrollStyle}>
        {latestRecords?.map(item => (
          <LeadCard
            key={item?.ID}
            customerData={item}
            staffListData={staffListData}
            leadSourceListData={leadSourceListData}
            leadStatusListData={leadStatusListData}
            isAdmin={isAdmin}
            vendorId={vendorId}
            onDelete={() => setSubmit(!submit)}
          />
        ))}
      </ScrollView>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          margin: 10,
          alignItems: 'center',
        }}>
        <TouchableOpacity
          onPress={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          style={{marginRight: 10}}>
          <Icon
            name="chevron-back"
            type="ionicon"
            color={currentPage === 1 ? '#999' : PRIMARY}
            size={30}
          />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleFirstPage}
          disabled={currentPage === 1}
          style={{marginRight: 10}}>
          <Text style={{color: currentPage === 1 ? '#999' : PRIMARY}}>
            First
          </Text>
        </TouchableOpacity>
        <Text
          color={THEME_COLOR}>{`Page ${currentPage} of ${totalPages}`}</Text>

        <TouchableOpacity
          onPress={handleLastPage}
          disabled={currentPage === totalPages}
          style={{marginLeft: 10}}>
          <Text style={{color: currentPage === totalPages ? '#999' : PRIMARY}}>
            Last
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          style={{marginLeft: 10}}>
          <Icon
            name="chevron-forward"
            type="ionicon"
            color={currentPage === totalPages ? '#999' : PRIMARY}
            size={30}
          />
        </TouchableOpacity>
      </View>
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}>
        <TouchableOpacity
          style={leadStyles.modalContainer}
          onPress={() => setModalVisible(false)}>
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
                    setFilterDate(null);
                    setValue('staffToAssign', null);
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
                    setModalVisible(false);
                    setDone(!done);
                  }}>
                  <Text
                    style={{...appStyles.subTitle, color: SUCCESS_COLOR}}
                    ml={10}>
                    Apply Filter
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
            {isTeamLeader ? (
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
            ) : null}

            <View
              style={{
                ...appStyles.row,
                paddingHorizontal: 12,
                marginTop: isTeamLeader ? 0 : 20,
              }}>
              <TouchableOpacity
                style={leadStyles.containerStyle}
                onPress={() => {
                  setOpenDatePicker(true);
                }}>
                <CustomInput
                  value={filterDate && dayjs(filterDate).format('YYYY-MM-DD')}
                  editable={false}
                  inputContainerStyle={leadStyles.inputContainerStyle}
                  containerStyle={{zIndex: 1}}
                  placeholder="Filter Date"
                  leftIcon={{
                    type: 'ant-design',
                    name: 'calendar',
                    size: 18,
                    color: GRAY_COLOR,
                  }}
                />
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
      <StaffSelectDialog
        visible={staffDialog}
        toggle={toggleStaffDialog}
        data={staffListData?.staffs}
        setValue={setValue}
        setSelectedValue={setSelectedStaff}
      />

      <DateTimePickerModal
        isVisible={openDatePicker}
        mode="date"
        onConfirm={res => {
          setOpenDatePicker(false);
          setFilterDate(res);
        }}
        onCancel={() => {
          setOpenDatePicker(false);
        }}
        is24Hour={true}
        timePickerModeAndroid="clock"
      />
    </BaseView>
  );
};

export default LeadFollowupsScreen;
