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
  PRIMARY_BOLD,
  PRIMARY_SEMIBOLD,
  SECONDARY,
  SUCCESS_COLOR,
  THEME_COLOR,
  WARNING_COLOR,
  WHITE,
  WINDOW_WIDTH,
  appStyles,
} from '../../../../theme';
import {ScrollView} from 'react-native';
import {leadStyles} from '../Leads/myLeads';
import {Badge, Icon, SearchBar} from '@rneui/themed';
import {Modal} from 'react-native';
import CustomInput from '../../../../components/customInput';
import {TelecallinCard} from '../../../../components/telecallingCard';
import Loader from '../../../../components/loader';
import dayjs from 'dayjs';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import {RenderEmptyData} from '../../../../components/renderEmptyData';
import {StyleSheet} from 'react-native';
import {Controller, useForm} from 'react-hook-form';
import {
  StaffSelectDialog,
  StatusSelectDialog,
} from '../../../../components/staffSelectDialog';
import {useAppStore} from '../../../../store/useAppStore';
import {useMutation, useQuery} from '@tanstack/react-query';
import {apis} from '../../../../service/api';
import {showErrorToast, showSuccessToast} from '../../../../utils/ToastManager';
import {useFocusEffect} from '@react-navigation/native';
import {RefreshControl} from 'react-native';
import Searchbar from '../../../../components/searchbarComponent';

const TeleFollowupsScreen = () => {
  const isAdmin = useAppStore(s => s.isAdmin);
  const isTeamLeader = useAppStore(s => s.isTeamLeader);
  const userId = useAppStore(s => s.userId);
  const vendorId = useAppStore(s => s.vendorId);
  const [searchStrings, setSearchStrings] = useState(null);
  const [modalVisible, setModalVisible] = useState(null);
  const [TeleFollowUpData] = useState({
    filterDate: null,
    staffToAssign: null,
    status: null,
  });
  const {control, setValue, getValues} = useForm({
    defaultValues: TeleFollowUpData,
  });
  const firstTimeRef = React.useRef(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [submit, setSubmit] = useState(false);
  const [openDatePicker, setOpenDatePicker] = useState(false);
  const [formModalVisible, setFormModalVisible] = useState(null);
  const [selectedTeleId, setSelectedTeleId] = useState(null);
  const [done, setDone] = useState(false);
  const [selectedFilterCount, setSelectedFilterCount] = useState(0);
  const scrollViewRef = useRef();
  const controllerRef = useRef(new AbortController());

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
    }, [submit, currentPage, done]),
  );
  const {
    data: todayFollowUpData,
    isLoading: isTodayFollowUpLoading,
    refetch: refetchTodayFollowUp,
    isRefetching: isTodayFollowUpRefetching,
  } = useQuery({
    queryKey: ['TodayFollowUps'],
    queryFn: async () => {
      const fieldData = getValues();
      const res = await apis.getTodayFollowUps(
        {
          VENDOR_ID: vendorId,
          STAFF_ID: userId,
          filter_staff: fieldData?.staffToAssign?.ID,
          start: (currentPage - 1) * 10,
          search: {value: searchStrings},
          filter_related_to: 'telecallings',
          filter_date_reminder: fieldData?.filterDate
            ? dayjs(fieldData?.filterDate).format('YYYY-MM-DD')
            : dayjs().format('YYYY-MM-DD'),
        },
        controllerRef.current.signal,
      );
      let filteredData = res?.data?.data;

      // Sort the data based on REMINDER_TIME in ascending order
      if (filteredData) {
        filteredData.sort((a, b) => {
          const timeA = new Date(a.REMINDER_DATE).getTime();
          const timeB = new Date(b.REMINDER_DATE).getTime();
          return timeA - timeB;
        });
      }
      setTotalPages(
        res?.data?.recordsFiltered === 0
          ? 1
          : Math.ceil(res?.data?.recordsFiltered / 10),
      );

      return filteredData;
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
        refetchTodayFollowUp();
        const filters = [fieldData?.filterDate, fieldData?.staffToAssign];
        const selectedCount = filters.reduce(
          (count, filter) => (filter ? count + 1 : count),
          0,
        );
        setSelectedFilterCount(selectedCount);
      }
      return () => {
        controllerRef.current.abort();
      };
    }, [submit, currentPage, done, controllerRef]),
  );
  const {data: staffListData, isLoading: staffLoading} = useQuery({
    queryKey: ['StaffListData'],
    queryFn: async () => {
      const res = await apis.getAllStaff(
        {
          VENDOR_ID: vendorId,
          STAFF_ID: userId,
        },
        controllerRef.current.signal,
      );
      return res?.data?.data;
    },
    enabled: !!(vendorId && controllerRef.current.signal),
    onCancel: () => {
      controllerRef.current.abort();
    },
  });
  const {mutate: convertToLead, isPending: isConvertingToLead} = useMutation({
    mutationFn: async payload => {
      const res = await apis.telecallingToLead(payload);
      return res.data;
    },
    onSuccess: data => {
      if (data?.type === 'success') {
        showSuccessToast(data?.message);
        setSubmit(!submit);
      } else {
        showErrorToast(data?.message);
      }
    },
  });
  const {data: leadStatusListData, isLoading: statusLoading} = useQuery({
    queryKey: ['StatusListData'],
    queryFn: async () => {
      const res = await apis.leadStatus(
        {
          VENDOR_ID: vendorId,
        },
        controllerRef.current.signal,
      );
      return res?.data?.data;
    },
    enabled: !!(vendorId && controllerRef.current.signal),
    onCancel: () => {
      controllerRef.current.abort();
    },
  });

  const [selectedStaff, setSelectedStaff] = useState([]);
  const [staffDialog, setStaffDialog] = useState(false);
  const toggleStaffDialog = () => setStaffDialog(!staffDialog);

  const [selectedStatus, setSelectedStatus] = useState([]);
  const [statusDialog, setStatusDialog] = useState(false);
  const toggleStatusDialog = () => setStatusDialog(!statusDialog);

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
  useEffect(() => {
    handlePageChange(1);
  }, [done, submit]);

  return (
    <BaseView>
      <Searchbar
        value={searchStrings}
        badgeValue={selectedFilterCount}
        onChangeText={txt => setSearchStrings(txt)}
        isAlsoFilter
        onClickFiter={() => setModalVisible(true)}
        Placeholder="Search Follow Ups"
        onEndEditing={() => {
          setSubmit(!submit);
        }}
        onClear={() => {
          setSubmit(!submit);
        }}
      />

      <ScrollView
        ref={scrollViewRef}
        refreshControl={
          <RefreshControl
            refreshing={false} // Set this to true to show the loading indicator
            onRefresh={() => refetchTodayFollowUp()}
          />
        }
        contentContainerStyle={appStyles.scrollStyle}>
        <Loader
          loading={
            staffLoading ||
            isTodayFollowUpLoading ||
            isConvertingToLead ||
            isTodayFollowUpRefetching
          }
        />
        <RenderEmptyData
          myData={todayFollowUpData}
          textColor={THEME_COLOR}
          style={{marginTop: -60}}
        />
        {todayFollowUpData?.map(item => (
          <TelecallinCard
            key={item?.ID}
            title={'Follow Up'}
            customerData={item}
            staffListData={staffListData}
            fallback={id => {
              setFormModalVisible(true);
              setSelectedTeleId(id);
            }}
            isAdmin={isAdmin ? true : false}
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
                    setValue('filterDate', null);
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
                ...appStyles.row,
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
                      setOpenDatePicker(true);
                    }}>
                    <CustomInput
                      value={value && dayjs(value).format('YYYY-MM-DD')}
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
                )}
                name="filterDate"
                defaultValue=""
              />
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      <Modal
        animationType="slide"
        transparent={true}
        visible={formModalVisible}
        onRequestClose={() => setFormModalVisible(false)}>
        <TouchableOpacity
          style={styles.modalContainer}
          onPress={() => setFormModalVisible(false)}>
          <TouchableOpacity style={styles.modal} activeOpacity={1}>
            <Text style={appStyles.title} mt={12} ta={'center'}>
              Convert To Lead
            </Text>

            <Controller
              control={control}
              rules={{
                required: true,
              }}
              render={({field: {onChange, onBlur, value}}) => (
                <TouchableOpacity
                  style={{width: WINDOW_WIDTH / 1.2, marginTop: 20}}
                  onPress={() => {
                    setStatusDialog(true);
                  }}>
                  <CustomInput
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value?.TITLE}
                    placeholder="Lead Status"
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
              name="status"
              defaultValue=""
            />
            <View style={styles.btnContainer}>
              <Text
                style={styles.btnTextStyle}
                onPress={() => {
                  setFormModalVisible(false);
                  setValue('status', null);
                }}>
                Cancel
              </Text>
              <Text
                onPress={() => {
                  convertToLead({
                    VENDOR_ID: vendorId,
                    ID: selectedTeleId,
                    STATUS: getValues('status')?.ID,
                  });
                  setFormModalVisible(false);
                  setValue('status', null);
                }}
                style={styles.btnTextStyle}>
                Convert
              </Text>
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
          setValue('filterDate', res);
        }}
        onCancel={() => {
          setOpenDatePicker(false);
        }}
        is24Hour={true}
        timePickerModeAndroid="clock"
      />
      <StatusSelectDialog
        visible={statusDialog}
        toggle={toggleStatusDialog}
        data={leadStatusListData?.statuss}
        setValue={setValue}
        setSelectedValue={setSelectedStatus}
      />
    </BaseView>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modal: {
    ...appStyles.shadow,
    backgroundColor: BACKGROUNDCOLOR,
    borderRadius: 10,
  },
  alertTitleText: {
    fontFamily: PRIMARY_SEMIBOLD,
    color: WHITE,
    padding: 20,
    fontSize: 20,
  },
  btnContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  btnTextStyle: {
    color: THEME_COLOR,
    fontSize: 14,
    fontFamily: PRIMARY_BOLD,
    backgroundColor: WHITE,
    padding: 6,
    borderRadius: 5,
    textAlign: 'center',
  },
});

export default TeleFollowupsScreen;
