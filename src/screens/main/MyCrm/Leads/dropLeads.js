import React, {useEffect, useRef, useState} from 'react';
import BaseView from '../../../../components/baseView';
import BackButton from '../../../../components/backButton';
import {Modal, View} from 'react-native';
import {
  BACKGROUNDCOLOR,
  PRIMARY,
  SUCCESS_COLOR,
  THEME_COLOR,
  WARNING_COLOR,
  appStyles,
} from '../../../../theme';
import {ScrollView} from 'react-native';
import {leadStyles} from '../Leads/myLeads';
import {Icon} from '@rneui/themed';
import {useRoute} from '@react-navigation/native';
import Loader from '../../../../components/loader';
import {TouchableOpacity} from 'react-native';
import Text from '../../../../components/customText';
import {RenderEmptyData} from '../../../../components/renderEmptyData';
import {useAppStore} from '../../../../store/useAppStore';
import {LeadCard} from '../../../../components/leadCard';
import {useMutation, useQuery} from '@tanstack/react-query';
import {apis} from '../../../../service/api';
import {showErrorToast, showSuccessToast} from '../../../../utils/ToastManager';
import Searchbar from '../../../../components/searchbarComponent';
import {StaffSelectDialog} from '../../../../components/staffSelectDialog';
import CustomInput from '../../../../components/customInput';
import {Controller, useForm} from 'react-hook-form';

const DroppedLeadsScreen = () => {
  const route = useRoute();
  const {staffListData, leadSourceListData, leadStatusListData} = route.params;
  const isAdmin = useAppStore(s => s.isAdmin);
  const isTeamLeader = useAppStore(s => s.isTeamLeader);
  const userId = useAppStore(s => s.userId);
  const vendorId = useAppStore(s => s.vendorId);
  const [searchStrings, setSearchStrings] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [submit, setSubmit] = useState(false);
  const [search, setSearch] = useState(false);
  const [selectedFilterCount, setSelectedFilterCount] = useState(0);
  const [modalVisible, setModalVisible] = useState(null);
  const scrollViewRef = useRef();
  const firstTimeRef = useRef(true);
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

  useEffect(() => {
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
  }, [currentPage, submit]);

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
    data: dropTelecallingData,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['DroppedLeads'],
    queryFn: async () => {
      const res = await apis.getAllDropLeads(
        {
          VENDOR_ID: vendorId,
          STAFF_ID: userId,
          filter_staff: getValues('staffToAssign')?.ID,
          search: {value: searchStrings},
          start: (currentPage - 1) * 10,
        },
        controllerRef.current.signal,
      );
      setTotalPages(
        res?.data?.recordsFiltered === 0
          ? 1
          : Math.ceil(res?.data?.recordsFiltered / 10),
      );
      const filters = [getValues('staffToAssign')];
      const selectedCount = filters.reduce(
        (count, filter) => (filter ? count + 1 : count),
        0,
      );
      setSelectedFilterCount(selectedCount);
      return res?.data?.data;
    },
    enabled: !!(vendorId && controllerRef.current.signal),
    onCancel: () => {
      controllerRef.current.abort();
    },
  });

  useEffect(() => {
    if (firstTimeRef.current) {
      firstTimeRef.current = false;
    } else {
      refetch();
    }

    return () => {
      controllerRef.current.abort();
    };
  }, [currentPage, submit, controllerRef]);

  const {mutate, isPending} = useMutation({
    mutationFn: async payload => {
      const res = await apis.restoreDroppedLead(payload);
      return res.data;
    },
    onSuccess: data => {
      if (data?.type === 'success') {
        showSuccessToast(data?.message);
        refetch();
      } else {
        showErrorToast(`${data?.message}`);
      }
    },
  });
  const restore = id => {
    mutate({
      VENDOR_ID: vendorId,
      ID: id,
    });
  };

  return (
    <BaseView>
      <Loader loading={isLoading || isPending} />
      <BackButton title={'Dropped Leads'} />

      <Searchbar
        value={searchStrings}
        badgeValue={selectedFilterCount}
        onChangeText={txt => setSearchStrings(txt)}
        isAlsoFilter={isTeamLeader}
        onClickFiter={() => setModalVisible(true)}
        Placeholder="Search dropped leads"
        onEndEditing={() => {
          setSearch(!search);
        }}
        onClear={() => setSearch(!search)}
      />
      <RenderEmptyData myData={dropTelecallingData} textColor={THEME_COLOR} />

      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={appStyles.scrollStyle}>
        {dropTelecallingData?.map(item => (
          <LeadCard
            key={item?.ID}
            customerData={item}
            staffListData={staffListData}
            title={'Dropped Lead'}
            isAdmin={isAdmin}
            vendorId={vendorId}
            onDelete={() => setSubmit(!submit)}
            leadSourceListData={leadSourceListData}
            leadStatusListData={leadStatusListData}
            onRestore={restore}
          />
        ))}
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

export default DroppedLeadsScreen;
