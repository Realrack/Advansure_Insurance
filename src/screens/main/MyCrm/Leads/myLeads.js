/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-native/no-inline-styles */
import {Modal, ScrollView, TouchableOpacity} from 'react-native';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import BaseView from '../../../../components/baseView';
import {View} from 'react-native';
import {Icon} from '@rneui/themed';
import {StyleSheet} from 'react-native';
import {
  BACKGROUNDCOLOR,
  GRAY_COLOR,
  THEME_COLOR,
  SUCCESS_COLOR,
  WARNING_COLOR,
  WHITE,
  WINDOW_WIDTH,
  appStyles,
  PRIMARY,
  ERROR_COLOR,
  TERTIARY,
  PRIMARY_SEMIBOLD,
} from '../../../../theme';
import Text from '../../../../components/customText';
import {Controller, useForm} from 'react-hook-form';
import CustomInput from '../../../../components/customInput';
import {
  SourceSelectDialog,
  StaffSelectDialog,
  StatusSelectDialog,
} from '../../../../components/staffSelectDialog';
import dayjs from 'dayjs';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {ROUTES} from '../../../../navigation/routes';
import CustomButton from '../../../../components/customButton';
import {LeadCard} from '../../../../components/leadCard';
import Loader from '../../../../components/loader';
import {RenderEmptyData} from '../../../../components/renderEmptyData';
import {RefreshControl} from 'react-native';
import {PERMISSIONS, RESULTS, check, request} from 'react-native-permissions';
import {useAppStore} from '../../../../store/useAppStore';
import {useQuery} from '@tanstack/react-query';
import {apis} from '../../../../service/api';
import MyAppLogo from '../../../../components/myLogo';
import Searchbar from '../../../../components/searchbarComponent';

const MyLeadsScreen = () => {
  const navigation = useNavigation();
  const vendorId = useAppStore(s => s.vendorId);
  const isAdmin = useAppStore(s => s.isAdmin);
  const isTeamLeader = useAppStore(s => s.isTeamLeader);
  const userId = useAppStore(s => s.userId);
  const [refresh, setRefresh] = useState(false);
  const [searchStrings, setSearchStrings] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [openFromDatePicker, setOpenFromDatePicker] = useState(false);
  const [openToDatePicker, setOpenToDatePicker] = useState(false);
  const [selectedFilterCount, setSelectedFilterCount] = useState(0);
  const firstTimeRef = React.useRef(true);
  const scrollViewRef = useRef();
  const controllerRef = useRef(new AbortController());
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [submit, setSubmit] = useState(false);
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
    }, [refresh, currentPage, submit]),
  );
  const [LeadData] = useState({
    source: null,
    staffToAssign: null,
    status: null,
    fromDate: null,
    toDate: null,
  });
  const {control, setValue, getValues} = useForm({
    defaultValues: LeadData,
  });

  const [selectedStaff, setSelectedStaff] = useState([]);
  const [staffDialog, setStaffDialog] = useState(false);
  const toggleStaffDialog = () => setStaffDialog(!staffDialog);

  const [selectedSource, setSelectedSource] = useState([]);
  const [sourceDialog, setSourceDialog] = useState(false);
  const toggleSourceDialog = () => setSourceDialog(!sourceDialog);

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

  const {
    data: allLeadData,
    isLoading: isAllLeadLoading,
    refetch: refetchAllLeads,
    isRefetching: isRefetchingAllLeads,
  } = useQuery({
    queryKey: ['GetAllLeads'],
    queryFn: async () => {
      const fieldData = getValues();
      const res = await apis.allLeads(
        {
          VENDOR_ID: vendorId,
          STAFF_ID: userId,
          filter_staff: fieldData?.staffToAssign?.ID,
          search: {value: searchStrings},
          start: (currentPage - 1) * 10,
          filter_source: fieldData?.source?.ID,
          filter_status: fieldData?.status?.ID,
          filter_date_start: fieldData?.fromDate && fieldData?.fromDate,
          filter_date_end: fieldData?.toDate && fieldData?.toDate,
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
  const {
    data: leadCountingData,
    isLoading: isLeadcountingLoading,
    refetch: refetchAllLeadCounting,
  } = useQuery({
    queryKey: ['LeadCounting'],
    queryFn: async () => {
      const fieldData = getValues();
      const res = await apis.getLeadCounting(
        {
          VENDOR_ID: vendorId,
          STAFF_ID: userId,
          filter_staff: fieldData?.staffToAssign?.ID,
          filter_related_to: 'leads',
          filter_date_reminder: dayjs().format('YYYY-MM-DD'),
        },
        controllerRef.current.signal,
      );
      return res?.data?.data;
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
        // if (vendorId && userId) {
        refetchAllLeads();
        const filters = [
          fieldData?.source,
          fieldData?.staffToAssign,
          fieldData?.status,
          fieldData?.fromDate,
          fieldData?.toDate,
        ];
        const selectedCount = filters.reduce(
          (count, filter) => (filter ? count + 1 : count),
          0,
        );
        setSelectedFilterCount(selectedCount);
        // }
      }
      return () => {
        controllerRef.current.abort();
      };
    }, [submit, currentPage, refresh, controllerRef]),
  );
  useFocusEffect(
    React.useCallback(() => {
      if (firstTimeRef.current) {
        firstTimeRef.current = false;
      } else {
        refetchAllLeadCounting();
      }

      return () => {
        controllerRef.current.abort();
      };
    }, [submit, refresh, refetchAllLeadCounting, controllerRef]),
  );

  const {data: staffListData, refetch: refetchStaffData} = useQuery({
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
  const {data: leadSourceListData, refetch: refetchSourceList} = useQuery({
    queryKey: ['SourceListData'],
    queryFn: async () => {
      const res = await apis.leadSource(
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
  const {data: leadStatusListData, refetch: refetchStatusList} = useQuery({
    queryKey: ['StatusListData'],
    queryFn: async () => {
      const res = await apis.leadStatus({
        VENDOR_ID: vendorId,
      });
      return res?.data?.data;
    },
    enabled: !!(vendorId && controllerRef.current.signal),
    onCancel: () => {
      controllerRef.current.abort();
    },
  });

  const requestMultiplePermissions = async () => {
    const callPhonePermissionStatus = await check(
      PERMISSIONS.ANDROID.CALL_PHONE,
    );
    const readCallLogPermissionStatus = await check(
      PERMISSIONS.ANDROID.READ_CALL_LOG,
    );

    if (
      callPhonePermissionStatus === RESULTS.GRANTED &&
      readCallLogPermissionStatus === RESULTS.GRANTED
    ) {
      // Both permissions are granted
    } else {
      // Request permissions that are not granted
      if (callPhonePermissionStatus !== RESULTS.GRANTED) {
        await request(PERMISSIONS.ANDROID.CALL_PHONE);
      }

      if (readCallLogPermissionStatus !== RESULTS.GRANTED) {
        await request(PERMISSIONS.ANDROID.READ_CALL_LOG);
      }
    }
  };

  useEffect(() => {
    if (firstTimeRef.current) {
      firstTimeRef.current = false;
      return;
    }
    refetchStaffData();
    refetchSourceList();
    refetchStatusList();
  }, [refresh]);
  useEffect(() => {
    requestMultiplePermissions();
  }, []);
  useEffect(() => {
    handlePageChange(1);
  }, [submit, refresh]);

  return (
    <BaseView>
      <MyAppLogo />
      <Loader
        loading={
          isAllLeadLoading || isLeadcountingLoading || isRefetchingAllLeads
        }
      />
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={false} // Set this to true to show the loading indicator
            onRefresh={() => setRefresh(!refresh)}
          />
        }
        ref={scrollViewRef}
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[1]} // Make the first child (search bar) sticky
      >
        <CustomButton
          title={'Add Lead'}
          onPress={() =>
            navigation.navigate(ROUTES.ADD_LEAD_SCREEN, {
              staffListData,
              leadSourceListData,
              leadStatusListData,
            })
          }
          containerStyle={{marginHorizontal: 25}}
        />
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 0,
            backgroundColor: BACKGROUNDCOLOR,
          }}>
          <View style={{height: 20}} />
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

          <View
            style={{
              ...appStyles.rowSpread,
              marginVertical: 10,
              marginHorizontal: 12,
            }}>
            <TouchableOpacity
              onPress={() => navigation.navigate(ROUTES.MY_LEADS_SCREEN)}
              style={{
                backgroundColor: TERTIARY,
                paddingTop: 4,
                borderRadius: 10,
                justifyContent: 'center',
                alignItems: 'center',
                paddingHorizontal: 12,
                borderWidth: 2,
                borderBottomWidth: 4,
                borderBottomColor: THEME_COLOR,
              }}>
              <Text style={{...appStyles.subTitle, color: THEME_COLOR}}>
                All Leads
              </Text>
              <Text
                style={{
                  color: WARNING_COLOR,
                  fontSize: 22,
                  textShadowColor: 'rgba(0, 0, 0, 0.3)',
                  textShadowOffset: {width: 1, height: 1},
                  textShadowRadius: 10,
                  padding: 0,
                  paddingBottom: 4,
                  fontFamily: PRIMARY_SEMIBOLD,
                }}>
                {leadCountingData?.AllLeads ?? 0}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate(ROUTES.LEAD_FOLLOW_UPS, {
                  leadSourceListData,
                  leadStatusListData,
                  staffListData,
                })
              }
              style={{
                backgroundColor: TERTIARY,
                paddingTop: 4,
                borderRadius: 10,
                justifyContent: 'center',
                alignItems: 'center',
                paddingHorizontal: 12,
                borderWidth: 2,
                borderColor: GRAY_COLOR,
              }}>
              <Text style={{...appStyles.subTitle, color: THEME_COLOR}}>
                Follow Ups
              </Text>
              <Text
                style={{
                  color: SUCCESS_COLOR,
                  fontSize: 22,
                  textShadowColor: 'rgba(0, 0, 0, 0.3)',
                  textShadowOffset: {width: 1, height: 1},
                  textShadowRadius: 10,
                  padding: 0,
                  paddingBottom: 4,
                  fontFamily: PRIMARY_SEMIBOLD,
                }}>
                {leadCountingData?.FollowUp ?? 0}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate(ROUTES.DROPPED_LEADS, {
                  staffListData,
                  leadSourceListData,
                  leadStatusListData,
                })
              }
              style={{
                backgroundColor: TERTIARY,
                paddingTop: 4,
                borderRadius: 10,
                justifyContent: 'center',
                alignItems: 'center',
                paddingHorizontal: 12,
                borderWidth: 2,
                borderColor: GRAY_COLOR,
              }}>
              <Text style={{...appStyles.subTitle, color: THEME_COLOR}}>
                Drop
              </Text>
              <Text
                style={{
                  color: ERROR_COLOR,
                  fontSize: 22,
                  textShadowColor: 'rgba(0, 0, 0, 0.3)',
                  textShadowOffset: {width: 1, height: 1},
                  textShadowRadius: 10,
                  padding: 0,
                  paddingBottom: 4,
                  fontFamily: PRIMARY_SEMIBOLD,
                }}>
                {leadCountingData?.drops ?? 0}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        <RenderEmptyData myData={allLeadData} textColor={THEME_COLOR} />
        <View>
          <View style={{padding: 12}}>
            {allLeadData?.map(item => (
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
                        setValue('source', null);
                        setValue('staffToAssign', null);
                        setValue('status', null);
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
                        setModalVisible(false);
                        setSubmit(!submit);
                      }}>
                      <Text
                        style={{...appStyles.subTitle, color: SUCCESS_COLOR}}
                        ml={10}>
                        Apply Filter
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
                <View
                  style={{
                    ...appStyles.row,
                    paddingHorizontal: 12,
                    marginTop: 12,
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
                          setSourceDialog(true);
                        }}>
                        <CustomInput
                          onBlur={onBlur}
                          onChangeText={onChange}
                          value={value?.TITLE}
                          placeholder="Source"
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
                    name="source"
                    defaultValue=""
                  />
                  {isTeamLeader && (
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
                  )}
                </View>
                <View
                  style={{
                    ...appStyles.row,
                    paddingHorizontal: 12,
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
                          setStatusDialog(true);
                        }}>
                        <CustomInput
                          onBlur={onBlur}
                          onChangeText={onChange}
                          value={value?.TITLE}
                          placeholder="Status"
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
                </View>
                <View
                  style={{
                    ...appStyles.rowSpread,
                    paddingHorizontal: 12,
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
                          leftIcon={{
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
                          leftIcon={{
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
          />

          <StaffSelectDialog
            visible={staffDialog}
            toggle={toggleStaffDialog}
            data={staffListData?.staffs}
            setValue={setValue}
            setSelectedValue={setSelectedStaff}
          />
          <SourceSelectDialog
            visible={sourceDialog}
            toggle={toggleSourceDialog}
            data={leadSourceListData?.sources}
            setValue={setValue}
            setSelectedValue={setSelectedSource}
          />
          <StatusSelectDialog
            visible={statusDialog}
            toggle={toggleStatusDialog}
            data={leadStatusListData?.statuss}
            setValue={setValue}
            setSelectedValue={setSelectedStatus}
          />
        </View>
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
    </BaseView>
  );
};
export const leadStyles = StyleSheet.create({
  dialer: {
    ...appStyles.shadow,
    ...appStyles.rowSpread,
    margin: 16,
    backgroundColor: WHITE,
    borderRadius: 10,
    flex: 1,
  },
  adminSearchBarStyles: {
    padding: 0,
    borderColor: 'transparent',
    marginTop: 0,
    width: '80%',
    borderTopLeftRadius: 30,
    borderBottomLeftRadius: 30,
    backgroundColor: WHITE,
  },
  searchBarContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    margin: 16,
    borderRadius: 30,
  },
  searchBarContainerStyle: {
    padding: 0,
    backgroundColor: WHITE,
    borderTopLeftRadius: 30,
    borderBottomLeftRadius: 30,
    borderColor: 'transparent',
    marginTop: 0,
    width: '80%',
  },
  searchBarStyle: {
    borderRadius: 20,
    padding: 0,
    borderColor: WHITE,
    color: THEME_COLOR,
    fontSize: 15,
  },
  labelText: {
    color: THEME_COLOR,
    marginLeft: 13,
    marginVertical: 4,
    fontSize: 14,
  },

  inputContainerStyle: {
    borderWidth: 1,
  },
  containerStyle: {
    flex: 1,
  },
  searchBarInputContainerStyle: {
    backgroundColor: 'white',
    borderRadius: 30,
    borderColor: WHITE,
    padding: 0,
  },
  leftContainerStyle: {
    width: 30,
    height: 30,
  },
  filterBtn: {
    ...appStyles.center,
    backgroundColor: WHITE,
    width: '20%',
    borderTopRightRadius: 30,
    borderBottomRightRadius: 30,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modal: {
    backgroundColor: WHITE,
    width: WINDOW_WIDTH,
    flex: 0.7,
  },
});

export default MyLeadsScreen;
