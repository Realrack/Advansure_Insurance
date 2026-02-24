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
import {useCrmStore} from '../../../../store/useCrmStore';
import {useRoute} from '@react-navigation/native';
import {TelecallinCard} from '../../../../components/telecallingCard';
import Loader from '../../../../components/loader';
import {STATUS} from '../../../../constants';
import {TouchableOpacity} from 'react-native';
import Text from '../../../../components/customText';
import {RenderEmptyData} from '../../../../components/renderEmptyData';
import {useAppStore} from '../../../../store/useAppStore';
import Searchbar from '../../../../components/searchbarComponent';
import {Controller, useForm} from 'react-hook-form';
import CustomInput from '../../../../components/customInput';
import {StaffSelectDialog} from '../../../../components/staffSelectDialog';

const DropCallsScreen = () => {
  const route = useRoute();
  const {staffListData} = route.params;
  const isAdmin = useAppStore(s => s.isAdmin);
  const isTeamLeader = useAppStore(s => s.isTeamLeader);
  const userId = useAppStore(s => s.userId);
  const vendorId = useAppStore(s => s.vendorId);
  const [search, setSearch] = useState(false);
  const [searchStrings, setSearchStrings] = useState(null);
  const droppedTelecalling = useCrmStore(s => s.droppedTelecalling);
  const dropTelecallingData = useCrmStore(s => s.dropTelecallingData);
  const droppedTelecallingStatus = useCrmStore(s => s.droppedTelecallingStatus);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [submit, setSubmit] = useState(false);
  const [selectedFilterCount, setSelectedFilterCount] = useState(0);
  const [modalVisible, setModalVisible] = useState(null);
  const scrollViewRef = useRef();
  const [FilterData] = useState({
    staffToAssign: null,
  });
  const {control, setValue, getValues} = useForm({
    defaultValues: FilterData,
  });

  const [selectedStaff, setSelectedStaff] = useState([]);
  const [staffDialog, setStaffDialog] = useState(false);
  const toggleStaffDialog = () => setStaffDialog(!staffDialog);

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
    const params = {
      VENDOR_ID: vendorId,
      STAFF_ID: userId,
      search: {value: searchStrings},
      start: (currentPage - 1) * 10,
      filter_staff: getValues('staffToAssign')?.ID,
    };
    droppedTelecalling(params).then(res => {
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
    });
  }, [currentPage, submit, search]);

  useEffect(() => {
    handlePageChange(1);
  }, [submit, search]);

  return (
    <BaseView>
      <Loader loading={droppedTelecallingStatus === STATUS.FETCHING} />
      <BackButton title={'Drop Calls'} />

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
      <RenderEmptyData myData={dropTelecallingData} textColor={THEME_COLOR} />

      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={appStyles.scrollStyle}>
        {dropTelecallingData?.map(item => (
          <TelecallinCard
            key={item?.ID}
            title={'Dropped Contact'}
            customerData={item}
            staffListData={staffListData}
            isAdmin={isAdmin ? true : false}
            vendorId={vendorId}
            onDelete={() => setSubmit(!submit)}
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

export default DropCallsScreen;
