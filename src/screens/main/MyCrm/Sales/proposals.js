/* eslint-disable react/no-unstable-nested-components */
import {Linking, ScrollView} from 'react-native';
import React, {useEffect, useRef, useState} from 'react';
import BaseView from '../../../../components/baseView';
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
  appStyles,
} from '../../../../theme';
import Text from '../../../../components/customText';
import CustomButton from '../../../../components/customButton';
import {useNavigation, useRoute} from '@react-navigation/native';
import {ROUTES} from '../../../../navigation/routes';
import {TouchableOpacity} from 'react-native';
import {Badge, Icon, ListItem, SearchBar} from '@rneui/themed';
import {ICON_ORIGIN, STATUS} from '../../../../constants';
import {Modal} from 'react-native';
import {leadStyles} from '../Leads/myLeads';
import {View} from 'react-native';
import {Controller, useForm} from 'react-hook-form';
import CustomInput from '../../../../components/customInput';
import {
  StaffSelectDialog,
  StatusSelectDialog2,
} from '../../../../components/staffSelectDialog';
import {projectStyles} from '../Projects/projects';
import {CardItem} from '../../../../components/cardItem';
import BackButton from '../../../../components/backButton';
import {showErrorToast, showSuccessToast} from '../../../../utils/ToastManager';
import dayjs from 'dayjs';
import SendIntentAndroid from 'react-native-send-intent';
import {useCrmStore} from '../../../../store/useCrmStore';
import Loader from '../../../../components/loader';
import {RenderEmptyData} from '../../../../components/renderEmptyData';
import {useAppStore} from '../../../../store/useAppStore';
import ReactNativeBlobUtil from 'react-native-blob-util';
import {requestStoragePermission} from '../../../../utils/downloadPermission';
import {filter} from 'lodash';
import Searchbar from '../../../../components/searchbarComponent';

export const ProposalCard = ({proposalData, vendorId, staffListData, from}) => {
  const navigation = useNavigation();
  const deleteRow = useCrmStore(s => s.deleteRow);
  const onDwnld = filePath => {
    SendIntentAndroid.openFileChooser({
      fileUrl: `${filePath}`,
      type: 'application/pdf',
      action: SendIntentAndroid.ACTION_VIEW,
    });
  };
  const downloadPDF = (myDate, pdfData) => {
    let date = new Date();
    let ext = '.pdf';
    const {config, fs} = ReactNativeBlobUtil;
    let DownloadDir = fs.dirs.DownloadDir;
    const filePath =
      DownloadDir +
      '/TDICRMProposal' +
      dayjs(myDate).format('DD-MM-YY') +
      Math.floor(date.getTime() + date.getSeconds() / 2) +
      ext;
    let options = {
      fileCache: true,
      addAndroidDownloads: {
        useDownloadManager: true,
        title: 'Proposal Pdf',
        mime: 'application/pdf',
        mediaScannable: true,
        overwrite: true,
        path: filePath,
        description: 'PDF File Downloaded Successfully',
        notification: true,
      },
    };

    config(options)
      .fetch('GET', pdfData)
      .then(async res => {
        await ReactNativeBlobUtil.MediaCollection.copyToMediaStore(
          {
            name: 'Proposal Pdf',
            parentFolder: 'TDI CRM Software',
            mimeType: 'application/pdf',
          },
          'Download',
          res.path(),
        );
        onDwnld(res?.data);
        showSuccessToast('PDF File Downloaded Successfully');
      });
  };

  const checkPermission = async (myDate, pdfData) => {
    const hasPermissions = await requestStoragePermission();
    if (hasPermissions) {
      downloadPDF(myDate, pdfData);
    }
  };

  const visitorName = filter(
    staffListData?.staffs,
    d => d.ID === proposalData?.VISITED_BY,
  );

  const staffName = filter(
    staffListData?.staffs,
    d => d.ID === proposalData?.STAFF_ID,
  );

  return (
    <>
      <ListItem.Swipeable
        leftContent={reset => (
          <TouchableOpacity
            onPress={() => {
              navigation.navigate(ROUTES.EDIT_PROPOSAL_SCREEN, {
                from,
                customerData: proposalData,
                staffListData,
              });
              reset();
            }}
            style={projectStyles.buttonStyle}>
            <Icon
              name="edit"
              color="#fdb93c"
              type="feather"
              reverse={true}
              reverseColor="#fff"
            />
          </TouchableOpacity>
        )}
        rightContent={reset => (
          <TouchableOpacity
            onPress={() => {
              const params = {
                VENDOR_ID: vendorId,
                ID: proposalData?.ID,
              };
              deleteRow('deletearow/purposal', params);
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
        )}
        containerStyle={projectStyles.swipeContainerStyle}>
        <View style={{flex: 1}}>
          <CardItem
            placeholder={'Proposal Id'}
            value={proposalData?.PURPOSAL_ID}
            placeholderColor={GRAY_COLOR}
            valueColor={THEME_COLOR}
          />
          {staffName?.length > 0 ? (
            <CardItem
              placeholder={'Assigned to'}
              value={staffName[0]?.NAME}
              placeholderColor={GRAY_COLOR}
              valueColor={THEME_COLOR}
            />
          ) : null}

          {visitorName?.length > 0 ? (
            <CardItem
              placeholder={'Visited By'}
              value={visitorName[0]?.NAME}
              placeholderColor={GRAY_COLOR}
              valueColor={THEME_COLOR}
            />
          ) : null}
          <CardItem
            placeholder={'Subject'}
            value={proposalData?.SUBJECT}
            placeholderColor={GRAY_COLOR}
            valueColor={THEME_COLOR}
          />

          <CardItem
            placeholder={'To'}
            value={proposalData?.PURPOSAL_TO}
            placeholderColor={GRAY_COLOR}
            valueColor={THEME_COLOR}
          />
          <CardItem
            placeholder={'Related To'}
            value={proposalData?.RELATED_TO === 'lead' ? 'Lead' : 'Customer'}
            placeholderColor={GRAY_COLOR}
            valueColor={THEME_COLOR}
          />
          <CardItem
            placeholder={'Total'}
            value={proposalData?.PURPOSAL_TOTAL}
            placeholderColor={GRAY_COLOR}
            valueColor={THEME_COLOR}
          />
          <CardItem
            placeholder={'Date Added'}
            value={proposalData?.DATE_ADDED}
            placeholderColor={GRAY_COLOR}
            valueColor={THEME_COLOR}
          />
          {proposalData?.OPEN_TILL && (
            <CardItem
              placeholder={'Open Till'}
              value={proposalData?.OPEN_TILL}
              placeholderColor={GRAY_COLOR}
              valueColor={THEME_COLOR}
            />
          )}
          {proposalData?.CONVERTED_INVOICE === null ? (
            <TouchableOpacity
              onPress={
                proposalData?.RELATED_TO === 'lead'
                  ? () => showErrorToast('First Convert Lead To Customer!')
                  : () => {
                      navigation.navigate(ROUTES.CONVERT_TO_INVOICE, {
                        from,
                        customerData: proposalData,
                        staffListData,
                      });
                    }
              }
              style={{
                alignSelf: 'flex-end',
                backgroundColor: SECONDARY,
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 8,
              }}>
              <Text color={WHITE} ff={PRIMARY_SEMIBOLD}>
                Convert To Invoice
              </Text>
            </TouchableOpacity>
          ) : null}

          <View
            style={{height: 1, backgroundColor: GRAY_COLOR, marginVertical: 8}}
          />
          <View style={appStyles.rowSpread}>
            <View style={appStyles.row}>
              <Text
                color={
                  proposalData?.STATUS_LIST[0]?.title === 'Open'
                    ? SUCCESS_COLOR
                    : WARNING_COLOR
                }
                ff={PRIMARY_BOLD}
                mr={15}>
                {proposalData?.STATUS_LIST[0]?.title}
              </Text>
              <Text
                color={WHITE}
                ff={PRIMARY_BOLD}
                mr={15}
                style={{
                  padding: 4,
                  borderRadius: 5,
                  backgroundColor:
                    proposalData?.CONVERTED_INVOICE === null
                      ? WARNING_COLOR
                      : SUCCESS_COLOR,
                }}>
                {proposalData?.CONVERTED_INVOICE === null
                  ? 'Not Converted'
                  : 'Converted'}
              </Text>
            </View>
            <View style={appStyles.row}>
              <TouchableOpacity
                style={{marginRight: 10}}
                onPress={() =>
                  navigation.navigate(ROUTES.PDF_SCREEN, {
                    pdfURL: proposalData?.proposal_download,
                    from: 'PROPOSAL',
                  })
                }>
                <Icon
                  name="eye"
                  type="ionicon"
                  size={25}
                  color={THEME_COLOR}
                  containerStyle={{marginRight: 10}}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={{marginRight: 10}}
                onPress={() => {
                  Linking.openURL(
                    `whatsapp://send?text=${
                      proposalData?.proposal_download
                    }&phone=91${proposalData?.MOBILE?.match(/\d{10}$/)[0]}`,
                  );
                }}>
                <Icon
                  name="share"
                  type={ICON_ORIGIN.ENTYPO}
                  size={25}
                  color={THEME_COLOR}
                  containerStyle={{marginRight: 10}}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={{marginRight: 10}}
                onPress={() =>
                  checkPermission(
                    proposalData?.DATE_ADDED,
                    proposalData?.proposal_download,
                  )
                }>
                <Icon
                  name="download"
                  type={ICON_ORIGIN.FONT_AWESOME}
                  size={25}
                  color={THEME_COLOR}
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ListItem.Swipeable>
      <View style={{height: 20}} />
    </>
  );
};

const ProposalScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const currentRouteName = route.name;
  const userId = useAppStore(s => s.userId);
  const isTeamLeader = useAppStore(s => s.isTeamLeader);
  const vendorId = useAppStore(s => s.vendorId);
  const [modalVisible, setModalVisible] = useState(false);
  const [searchStrings, setSearchStrings] = useState(null);
  const [done, setDone] = useState(false);
  const [FilterData] = useState({
    staffToAssign: null,
    status: null,
  });
  const {control, setValue, getValues} = useForm({
    defaultValues: FilterData,
  });
  const [selectedStatus, setSelectedStatus] = useState([]);
  const [statusDialog, setStatusDialog] = useState(false);
  const toggleStatusDialog = () => setStatusDialog(!statusDialog);
  const [selectedStaff, setSelectedStaff] = useState([]);
  const [staffDialog, setStaffDialog] = useState(false);
  const toggleStaffDialog = () => setStaffDialog(!staffDialog);
  const getAllProposals = useCrmStore(s => s.getAllProposals);
  const getAllProposalsStatus = useCrmStore(s => s.getAllProposalsStatus);
  const allProposalsData = useCrmStore(s => s.allProposalsData);
  const getStaffList = useCrmStore(s => s.getStaffList);
  const staffListData = useCrmStore(s => s.staffListData);
  const deleteRowStatus = useCrmStore(s => s.deleteRowStatus);
  const addInvoiceStatus = useCrmStore(s => s.addInvoiceStatus);
  const addProposalStatus = useCrmStore(s => s.addProposalStatus);
  const editProposalStatus = useCrmStore(s => s.editProposalStatus);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const scrollViewRef = useRef();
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
    if (vendorId) {
      getStaffList({
        VENDOR_ID: vendorId,
        STAFF_ID: userId,
      });
      setValue('status', 'All');
    }
  }, [vendorId]);
  const [selectedFilterCount, setSelectedFilterCount] = useState(0);

  useEffect(() => {
    const data = getValues();
    if (userId && vendorId) {
      getAllProposals({
        VENDOR_ID: vendorId,
        start: (currentPage - 1) * 10,
        search: {value: searchStrings},
        filter_converted:
          data?.status === 'Converted'
            ? '1'
            : data?.status === 'Not Converted'
            ? '0'
            : null,
        filterstaff: data?.staffToAssign?.ID,
        STAFF_ID: userId,
      }).then(res => {
        setTotalPages(
          res?.data?.recordsFiltered === 0
            ? 1
            : Math.ceil(res?.data?.recordsFiltered / 10),
        );
      });
      const filters = [data?.staffToAssign, data?.status];

      // Step 3: Use reduce on the array to count selected filters
      const selectedCount = filters.reduce(
        (count, filter) => (filter ? count + 1 : count),
        0,
      );

      setSelectedFilterCount(selectedCount);
    }
  }, [
    userId,
    vendorId,
    done,
    currentPage,
    deleteRowStatus,
    addInvoiceStatus,
    editProposalStatus,
    addProposalStatus,
  ]);

  return (
    <BaseView>
      {currentRouteName === ROUTES.PROPOSAL_SCREEN_HOME && (
        <BackButton
          title={'Proposal'}
          titleColor={THEME_COLOR}
          iconColor={THEME_COLOR}
        />
      )}
      <Loader loading={getAllProposalsStatus === STATUS.FETCHING} />
      <ScrollView stickyHeaderIndices={[1]} ref={scrollViewRef}>
        <CustomButton
          title={'Add Proposal'}
          buttonStyle={{backgroundColor: THEME_COLOR}}
          onPress={() =>
            navigation.navigate(ROUTES.ADD_PROPOSAL_SCREEN, {
              from: 'Sales',
              customerData: null,
              staffListData,
            })
          }
          containerStyle={{marginHorizontal: 30}}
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
            isAlsoFilter
            onClickFiter={() => setModalVisible(true)}
            Placeholder="Search Proposals"
            onEndEditing={() => {
              setDone(!done);
            }}
            onClear={() => {
              setDone(!done);
            }}
          />
        </View>

        <RenderEmptyData myData={allProposalsData} textColor={THEME_COLOR} />

        <View style={{paddingHorizontal: 12}}>
          {allProposalsData?.map((item, index) => (
            <ProposalCard
              key={item?.ID}
              proposalData={item}
              vendorId={vendorId}
              staffListData={staffListData}
              from={'Sales'}
            />
          ))}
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
                marginBottom: 20,
              }}>
              <Text style={appStyles.title}>Filters</Text>
              <View style={appStyles.rowSpread}>
                <TouchableOpacity
                  onPress={() => {
                    setValue('staffToAssign', null);
                    setValue('status', 'All');
                  }}>
                  <Text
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
                }}>
                <Controller
                  control={control}
                  rules={{
                    required: true,
                  }}
                  render={({field: {onChange, onBlur, value}}) => (
                    <TouchableOpacity
                      style={leadStyles.containerStyle}
                      onPress={() => setStaffDialog(true)}>
                      <CustomInput
                        onBlur={onBlur}
                        onChangeText={onChange}
                        value={value?.NAME}
                        placeholder="Select Staff"
                        editable={false}
                        rightIcon={{type: 'ant-design', name: 'down', size: 18}}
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
              }}>
              <Controller
                control={control}
                rules={{
                  required: true,
                }}
                render={({field: {onChange, onBlur, value}}) => (
                  <TouchableOpacity
                    style={leadStyles.containerStyle}
                    onPress={() => setStatusDialog(true)}>
                    <CustomInput
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      placeholder="Select Status"
                      editable={false}
                      rightIcon={{type: 'ant-design', name: 'down', size: 18}}
                      inputContainerStyle={leadStyles.inputContainerStyle}
                    />
                  </TouchableOpacity>
                )}
                name="status"
                defaultValue=""
              />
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
      <StatusSelectDialog2
        visible={statusDialog}
        toggle={toggleStatusDialog}
        data={['All', 'Converted', 'Not Converted']}
        setValue={setValue}
        setSelectedValue={setSelectedStatus}
      />
    </BaseView>
  );
};

export default ProposalScreen;
