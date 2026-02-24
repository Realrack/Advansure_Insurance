import React, {useEffect, useState} from 'react';
import BaseView from '../../../../components/baseView';
import Loader from '../../../../components/loader';
import CustomButton from '../../../../components/customButton';
import {ScrollView, View, Modal} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {ROUTES} from '../../../../navigation/routes';
import BackButton from '../../../../components/backButton';
import {useAppStore} from '../../../../store/useAppStore';
import {useMutation, useQuery} from '@tanstack/react-query';
import {apis} from '../../../../service/api';
import {TouchableOpacity} from 'react-native';
import {
  BACKGROUNDCOLOR,
  BLACK,
  ERROR_COLOR,
  GRAY_COLOR,
  PRIMARY,
  SUCCESS_COLOR,
  THEME_COLOR,
  WARNING_COLOR,
  WHITE,
  appStyles,
} from '../../../../theme';
import Text from '../../../../components/customText';
import {Badge, Icon, ListItem} from '@rneui/themed';
import {leadStyles} from '../Leads/myLeads';
import {Controller, useForm} from 'react-hook-form';
import {StaffSelectDialog} from '../../../../components/staffSelectDialog';
import CustomInput from '../../../../components/customInput';
import dayjs from 'dayjs';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import {projectStyles} from '../Projects/projects';
import {showErrorToast, showSuccessToast} from '../../../../utils/ToastManager';
import {RenderEmptyData} from '../../../../components/renderEmptyData';
import {CardItem} from '../../../../components/cardItem';
import ImageViewer from 'react-native-image-zoom-viewer';

const PerDayReportCard = ({item, vendorId, onDelete, fallBack}) => {
  const navigation = useNavigation();
  const isTeamLeader = useAppStore(s => s.isTeamLeader);
  const {mutate} = useMutation({
    mutationFn: async payload => {
      const {uri, data} = payload;
      const res = await apis.deleteRow(uri, data);
      return res.data;
    },
    onSuccess: data => {
      if (data?.type === 'success') {
        showSuccessToast(
          data?.message === 'Row deleted'
            ? 'Data Deleted Successfully!'
            : data?.message,
        );
        onDelete();
      } else {
        showErrorToast(`${data?.message}`);
      }
    },
  });

  const getExtention = filename => {
    // To get the file extension
    return /[.]/.exec(filename) ? /[^.]+$/.exec(filename) : undefined;
  };
  return (
    <>
      <ListItem.Swipeable
        rightContent={
          isTeamLeader
            ? reset => (
                <TouchableOpacity
                  onPress={() => {
                    const params = {
                      VENDOR_ID: vendorId,
                      ID: item?.ID,
                    };
                    mutate({uri: 'deletearow/staff_report', data: params});
                    reset();
                  }}
                  style={projectStyles.buttonStyle}>
                  <Icon
                    name="delete"
                    color="#ff4500"
                    reverse={true}
                    reverseColor="#fff"
                  />
                </TouchableOpacity>
              )
            : null
        }
        containerStyle={projectStyles.swipeContainerStyle}>
        <View style={{flex: 1}}>
          <Text ta={'center'} style={appStyles.subTitle}>
            {item?.CONTENT}
          </Text>
          {isTeamLeader && (
            <CardItem
              placeholder={'Staff Name'}
              value={item?.FIRST_NAME + ' ' + item?.LAST_NAME}
              placeholderColor={THEME_COLOR}
              valueColor={BLACK}
            />
          )}
          <CardItem
            placeholder={'Report Date'}
            value={dayjs(item?.REPORT_DATE).format('DD MMM YYYY')}
            placeholderColor={THEME_COLOR}
            valueColor={BLACK}
          />
          {item?.FILE_PATH && (
            <TouchableOpacity
              onPress={() => {
                getExtention(item?.FILE_PATH)[0] === 'pdf'
                  ? navigation.navigate(ROUTES.PDF_SCREEN, {
                      pdfURL: `https://www.new.advansureinsurance.com/uploads/staff/${item?.FILE_PATH}`,
                      from: 'REPORT',
                    })
                  : fallBack(item?.FILE_PATH);
              }}
              style={{
                ...appStyles.row,
                ...appStyles.shadow,
                backgroundColor: SUCCESS_COLOR,
                alignSelf: 'flex-end',
                padding: 4,
                justifyContent: 'center',
                alignItems: 'center',
                borderRadius: 6,
              }}>
              <Text style={{...appStyles.subTitle, color: WHITE}}>
                View File
              </Text>
              {/* <Icon name="eye" type="ionicon" size={25} color={WHITE} /> */}
            </TouchableOpacity>
          )}
        </View>
      </ListItem.Swipeable>
      <View style={{height: 20}} />
    </>
  );
};

const ShowPerDayReportScreen = () => {
  const navigation = useNavigation();
  const isAdmin = useAppStore(s => s.isAdmin);
  const isTeamLeader = useAppStore(s => s.isTeamLeader);
  const userId = useAppStore(s => s.userId);
  const vendorId = useAppStore(s => s.vendorId);
  const [visible, setVisible] = useState(false);
  const [refresh, setRefresh] = useState(false);
  const [openFromDatePicker, setOpenFromDatePicker] = useState(false);
  const [openToDatePicker, setOpenToDatePicker] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedFilterCount, setSelectedFilterCount] = useState(0);
  const [imageVisible, setImageVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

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

  const [FilterData] = useState({
    staffToAssign: null,
    fromDate: null,
    toDate: null,
  });
  const {control, setValue, getValues} = useForm({
    defaultValues: FilterData,
  });

  const [selectedStaff, setSelectedStaff] = useState([]);
  const [staffDialog, setStaffDialog] = useState(false);
  const toggleStaffDialog = () => setStaffDialog(!staffDialog);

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

  const {
    data: staffReportingData,
    isLoading: reportLoading,
    refetch,
  } = useQuery({
    queryKey: ['StaffReportingData'],
    queryFn: async () => {
      const fieldData = getValues();
      const res = await apis.getStaffWorkReport({
        VENDOR_ID: vendorId,
        filter_staff: fieldData?.staffToAssign?.ID,
        STAFF_ID: userId,
        start: (currentPage - 1) * 10,
        filter_date_start: fieldData?.fromDate
          ? dayjs(fieldData?.fromDate).format('YYYY-MM-DD')
          : dayjs(new Date()).format('YYYY-MM-DD'),
        filter_date_end: fieldData?.toDate
          ? dayjs(fieldData?.toDate).format('YYYY-MM-DD')
          : dayjs(new Date()).format('YYYY-MM-DD'),
      });
      setTotalPages(
        res?.data?.recordsFiltered === 0
          ? 1
          : Math.ceil(res?.data?.recordsFiltered / 10),
      );
      return res?.data?.data;
    },
    enabled: !!(vendorId && userId),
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
  }, [refresh, currentPage]);

  return (
    <BaseView>
      <Loader loading={staffLoading || reportLoading} />
      <BackButton title={isAdmin ? 'Staff Report' : 'My Report'} />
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
      <ScrollView
        // refreshControl={
        //   <RefreshControl
        //     refreshing={false} // Set this to true to show the loading indicator
        //     // onRefresh={() => setRefresh(!refresh)}
        //   />
        // }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{flexGrow: 1}}
        stickyHeaderIndices={[1]}>
        <View style={{margin: 12}}>
          {!isAdmin && (
            <CustomButton
              title={'Add Reporting'}
              onPress={() => navigation.navigate(ROUTES.ADD_WORK_REPORT)}
            />
          )}
          <View style={{height: 30}} />

          <RenderEmptyData
            myData={staffReportingData}
            textColor={THEME_COLOR}
          />

          {staffReportingData?.map(i => (
            <PerDayReportCard
              key={i?.ID}
              vendorId={vendorId}
              onDelete={() => setRefresh(!refresh)}
              item={i}
              isAdmin={isAdmin}
              fallBack={img => {
                setImageVisible(true);
                setSelectedImage(img);
              }}
            />
          ))}
        </View>
      </ScrollView>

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

      <Modal
        transparent={false}
        animationType="fade"
        visible={imageVisible}
        onRequestClose={() => setImageVisible(false)}>
        <View style={{flex: 1}}>
          <ImageViewer
            imageUrls={[
              {
                url: `https://www.new.advansureinsurance.com/uploads/staff/${selectedImage}`,
              },
            ]}
            enableSwipeDown
            onSwipeDown={() => setImageVisible(false)}
          />
        </View>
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

export default ShowPerDayReportScreen;
