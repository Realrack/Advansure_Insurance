/* eslint-disable react-hooks/exhaustive-deps */
import {Modal, ScrollView, TouchableOpacity} from 'react-native';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import BaseView from '../../../../components/baseView';
import {View} from 'react-native';
import {Icon} from '@rneui/themed';
import {StyleSheet} from 'react-native';
import {
  BACKGROUNDCOLOR,
  ERROR_COLOR,
  PRIMARY_BOLD,
  PRIMARY_SEMIBOLD,
  TERTIARY,
  SUCCESS_COLOR,
  THEME_COLOR,
  WARNING_COLOR,
  WHITE,
  appStyles,
  PRIMARY,
  WINDOW_WIDTH,
  GRAY_COLOR,
} from '../../../../theme';
import Text from '../../../../components/customText';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {ROUTES} from '../../../../navigation/routes';
import Loader from '../../../../components/loader';
import {TelecallinCard} from '../../../../components/telecallingCard';
import {RenderEmptyData} from '../../../../components/renderEmptyData';
import {showErrorToast, showSuccessToast} from '../../../../utils/ToastManager';
import {RefreshControl} from 'react-native';
import {PERMISSIONS, RESULTS, check, request} from 'react-native-permissions';
import CustomInput from '../../../../components/customInput';
import {Controller, useForm} from 'react-hook-form';
import {
  SingleSelectDialog,
  StaffSelectDialog,
  StatusSelectDialog,
} from '../../../../components/staffSelectDialog';
import CustomButton from '../../../../components/customButton';
import {keepPreviousData, useMutation, useQuery} from '@tanstack/react-query';
import {apis} from '../../../../service/api';
import {useAppStore} from '../../../../store/useAppStore';
import MyAppLogo from '../../../../components/myLogo';
import Searchbar from '../../../../components/searchbarComponent';

const MyTelecallingScreen = () => {
  const navigation = useNavigation();
  const isAdmin = useAppStore(s => s.isAdmin);
  const isTeamLeader = useAppStore(s => s.isTeamLeader);
  const userId = useAppStore(s => s.userId);
  const vendorId = useAppStore(s => s.vendorId);
  const [searchStrings, setSearchStrings] = useState(null);
  const [submit, setSubmit] = useState(false);
  const [refresh, setRefresh] = useState(false);
  const [search, setSearch] = useState(false);
  const [modalVisible, setModalVisible] = useState(null);
  const [formModalVisible, setFormModalVisible] = useState(null);
  const [selectedTeleId, setSelectedTeleId] = useState(null);
  const [selectedFilterCount, setSelectedFilterCount] = useState(0);
  const firstTimeRef = React.useRef(true);
  const [FilterData] = useState({
    staffToAssign: null,
    multipleData: null,
    teleTitle: null,
    status: null,
  });
  const {control, setValue, getValues} = useForm({
    defaultValues: FilterData,
  });
  const [selectedStaff, setSelectedStaff] = useState([]);
  const [staffDialog, setStaffDialog] = useState(false);
  const toggleStaffDialog = () => setStaffDialog(!staffDialog);
  const [selectedStatus, setSelectedStatus] = useState([]);
  const [statusDialog, setStatusDialog] = useState(false);
  const toggleStatusDialog = () => setStatusDialog(!statusDialog);
  const [multipleDialog, setMultipleDialog] = useState(false);
  const toggleMultipleDialog = () => setMultipleDialog(!multipleDialog);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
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
    }, [refresh, submit, currentPage]),
  );

  const {
    data: allTelecallingData,
    isLoading: isAllTelecallingLoading,
    refetch: refetchAllTelecallings,
    isRefetching: isRefetchingAllTelecallings,
  } = useQuery({
    queryKey: ['GetAllTelecallings'],
    queryFn: async () => {
      const fieldData = getValues();
      const res = await apis.getAllTelecallings(
        {
          VENDOR_ID: vendorId,
          STAFF_ID: userId,
          search: {value: searchStrings},
          start: (currentPage - 1) * 10,
          filter_staff: fieldData?.staffToAssign?.ID,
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
    placeholderData: keepPreviousData,
    enabled: !!(vendorId && userId && controllerRef.current.signal),
    onCancel: () => {
      controllerRef.current.abort();
    },
  });

  const {
    data: countingData,
    isLoading: isTelecountingLoading,
    refetch: refetchAllTelecallingCounting,
  } = useQuery({
    queryKey: ['TelecallingCounting'],
    queryFn: async () => {
      const fieldData = getValues();
      const res = await apis.getTeleCounting(
        {
          VENDOR_ID: vendorId,
          STAFF_ID: userId,
          filter_staff: fieldData?.staffToAssign?.ID ?? null,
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

  useFocusEffect(
    React.useCallback(() => {
      if (firstTimeRef.current) {
        firstTimeRef.current = false;
      } else {
        refetchAllTelecallingCounting();
      }

      return () => {
        controllerRef.current.abort();
      };
    }, [refresh, submit, refetchAllTelecallingCounting, controllerRef]),
  );

  useFocusEffect(
    React.useCallback(() => {
      if (firstTimeRef.current) {
        firstTimeRef.current = false;
      } else {
        const fieldData = getValues();
        refetchAllTelecallings();
        const filters = [fieldData?.staffToAssign, fieldData?.multipleData];
        const selectedCount = filters.reduce(
          (count, filter) => (filter ? count + 1 : count),
          0,
        );
        setSelectedFilterCount(selectedCount);
      }
      return () => {
        controllerRef.current.abort();
      };
    }, [
      submit,
      currentPage,
      refresh,
      search,
      refetchAllTelecallings,
      controllerRef,
    ]),
  );

  const {data: leadStatusListData, refetch: refetchLeadStatus} = useQuery({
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
  });

  const handlePageChange = newPage => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };
  const handleFirstPage = () => {
    handlePageChange(1);
  };
  const handleLastPage = () => {
    handlePageChange(totalPages);
  };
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
    refetchLeadStatus();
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

      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={false} // Set this to true to show the loading indicator
            onRefresh={() => {
              setRefresh(!refresh);
            }}
          />
        }
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[1]}>
        <CustomButton
          title={'Add Contact'}
          containerStyle={{marginHorizontal: 25}}
          onPress={() =>
            navigation.navigate(ROUTES.ADD_CONTACTS_SCREEN, {
              staffListData,
            })
          }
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
          <Searchbar
            value={searchStrings}
            badgeValue={selectedFilterCount}
            onChangeText={txt => setSearchStrings(txt)}
            isAlsoFilter={isTeamLeader}
            onClickFiter={() => setModalVisible(true)}
            Placeholder="Search Contact"
            onEndEditing={() => {
              setSearch(!search);
            }}
            onClear={() => setSearch(!search)}
          />

          <View
            style={{
              ...appStyles.rowSpread,
              marginVertical: 10,
              marginHorizontal: 12,
            }}>
            <TouchableOpacity
              onPress={() => navigation.navigate(ROUTES.MY_TELECALLING_SCREEN)}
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
                New Data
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
                {countingData?.NewTotal ?? 0}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => navigation.navigate(ROUTES.CONNECTED_NAVIGATAOR)}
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
                Connected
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
                {countingData?.ConnectedTotal ?? 0}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate(ROUTES.DROP_CALLS_SCREEN, {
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
                {countingData?.DropTotal ?? 0}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        <Loader
          loading={
            isAllTelecallingLoading ||
            isTelecountingLoading ||
            isRefetchingAllTelecallings ||
            isConvertingToLead
          }
        />
        <RenderEmptyData
          myData={allTelecallingData ?? []}
          textColor={THEME_COLOR}
        />
        <View>
          <View style={{padding: 12}}>
            {allTelecallingData?.map(item => (
              <TelecallinCard
                key={item?.ID}
                customerData={item}
                staffListData={staffListData}
                isAdmin={isAdmin ? true : false}
                vendorId={vendorId}
                fallback={id => {
                  setFormModalVisible(true);
                  setSelectedTeleId(id);
                }}
                onDelete={() => setSubmit(!submit)}
              />
            ))}
          </View>
        </View>
      </ScrollView>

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
                    setValue('staffToAssign', null);
                    setValue('multipleData', null);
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
      <StaffSelectDialog
        visible={staffDialog}
        toggle={toggleStaffDialog}
        data={staffListData?.staffs}
        setValue={setValue}
        setSelectedValue={setSelectedStaff}
      />
      <SingleSelectDialog
        visible={multipleDialog}
        toggle={toggleMultipleDialog}
        data={['Assigned', 'Non-Assigned']}
        setValue={data => setValue('multipleData', data)}
        title={'Data Type'}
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
export const leadStyles = StyleSheet.create({
  dialer: {
    ...appStyles.shadow,
    margin: 16,
    backgroundColor: WHITE,
    borderRadius: 10,
    padding: 12,
    flex: 1,
  },
  searchBarContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    margin: 16,
    borderRadius: 30,
    backgroundColor: WHITE,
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
  filterBtn: {
    ...appStyles.center,
    backgroundColor: WHITE,
    width: '20%',
    borderTopRightRadius: 30,
    borderBottomRightRadius: 30,
  },
  searchBarContainerStyle: {
    padding: 0,
    backgroundColor: WHITE,
    borderRadius: 30,
    borderColor: 'transparent',
    marginTop: 0,
    width: '100%',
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
    backgroundColor: WHITE,
    borderRadius: 30,
    borderColor: WHITE,
    padding: 0,
  },
  leftContainerStyle: {
    width: 30,
    height: 30,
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
    // width: 50,
  },
});

export default MyTelecallingScreen;
