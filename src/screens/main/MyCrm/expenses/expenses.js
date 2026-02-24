import {ScrollView} from 'react-native';
import React, {useRef, useState} from 'react';
import BaseView from '../../../../components/baseView';
import {
  BACKGROUNDCOLOR,
  BLACK,
  ERROR_COLOR,
  GRAY_COLOR,
  PRIMARY,
  SECONDARY,
  SUCCESS_COLOR,
  THEME_COLOR,
  WARNING_COLOR,
  appStyles,
} from '../../../../theme';
import Text from '../../../../components/customText';
import CustomButton from '../../../../components/customButton';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {ROUTES} from '../../../../navigation/routes';
import {TouchableOpacity} from 'react-native';
import {leadStyles} from '../Leads/myLeads';
import CustomInput from '../../../../components/customInput';
import {Controller, useForm} from 'react-hook-form';
import {Badge, Icon, ListItem, SearchBar} from '@rneui/themed';
import {Modal} from 'react-native';
import {View} from 'react-native';
import dayjs from 'dayjs';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import {SingleSelectDialog2} from '../../../../components/staffSelectDialog';
import {CardItem} from '../../../../components/cardItem';
import {projectStyles} from '../Projects/projects';
import BackButton from '../../../../components/backButton';
import Loader from '../../../../components/loader';
import {RenderEmptyData} from '../../../../components/renderEmptyData';
import {useMutation, useQuery} from '@tanstack/react-query';
import {apis} from '../../../../service/api';
import {useAppStore} from '../../../../store/useAppStore';
import {showErrorToast, showSuccessToast} from '../../../../utils/ToastManager';

export const ExpenseCard = ({
  expenseData,
  staffListData,
  categoryData,
  vendorId,
  onDelete,
}) => {
  const navigation = useNavigation();

  // const totalAmount = parseFloat(invoiceData?.AMOUNT?.replace('Rs. ', ''));
  // const totalPaid = parseFloat(invoiceData?.TOTAL_PAID ?? '0');

  // Calculate due amount
  // const dueAmount = totalAmount - totalPaid;

  const selectedStaff = expenseData?.staff?.filter(i => i.selected == 1);
  const selectedCategory = expenseData?.TYPES?.filter(i => i.selected == 1);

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
        showErrorToast(data?.message);
      }
    },
  });

  return (
    <>
      <ListItem.Swipeable
        leftContent={reset => (
          <TouchableOpacity
            onPress={() => {
              navigation.navigate(ROUTES.EDIT_EXPANSES_SCREEN, {
                expenseData,
                staffListData,
                categoryData,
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
                ID: expenseData?.ID,
              };
              mutate({uri: 'deletearow/expense', data: params});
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
          <View style={appStyles.rowSpread}>
            <View style={{flex: 1}}>
              {expenseData?.COMMENTS && (
                <Text mr={10} style={appStyles.subTitle}>
                  {expenseData?.COMMENTS ?? 'Miscellaneous'}
                </Text>
              )}
              {selectedStaff?.length > 0 && (
                <CardItem
                  placeholder={'Staff'}
                  value={selectedStaff[0]?.name}
                  placeholderColor={THEME_COLOR}
                  valueColor={BLACK}
                />
              )}
              <CardItem
                placeholder={'Category'}
                value={selectedCategory[0]?.name}
                placeholderColor={THEME_COLOR}
                valueColor={BLACK}
              />
            </View>
            <View>
              <Text
                style={{...appStyles.title, color: SUCCESS_COLOR}}
                ta={'right'}>{`₹${expenseData?.EXPENSE_AMOUNT}`}</Text>
              <Text ta={'right'}>{expenseData?.EXPENSE_DATE}</Text>
            </View>
          </View>
        </View>
      </ListItem.Swipeable>

      <View style={{height: 20}} />
    </>
  );
};

const ExpansesScreen = () => {
  const navigation = useNavigation();
  const vendorId = useAppStore(s => s.vendorId);
  const userId = useAppStore(s => s.userId);
  const firstTimeRef = React.useRef(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [done, setDone] = useState(false);
  const [searchStrings, setSearchStrings] = useState(null);
  const [focused, setFocused] = useState(false);
  const [openFromDatePicker, setOpenFromDatePicker] = useState(false);
  const [openToDatePicker, setOpenToDatePicker] = useState(false);
  const [FilterData] = useState({
    fromDate: null,
    toDate: null,
    category: null,
  });
  const {control, setValue, getValues} = useForm({
    defaultValues: FilterData,
  });

  const [categoryDialog, setCategoryDialog] = useState(false);
  const toggleCategoryDialog = () => setCategoryDialog(!categoryDialog);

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
  const [selectedFilterCount, setSelectedFilterCount] = useState(0);

  const {data: categoryData, isLoading: categoryLoading} = useQuery({
    queryKey: ['ExpenseCategoryData'],
    queryFn: async () => {
      const res = await apis.getAllExpenseCategories({
        VENDOR_ID: vendorId,
      });
      return res?.data?.data;
    },
    enabled: !!vendorId,
  });

  const {
    data: expensesData,
    isLoading: expensesLoading,
    refetch: refetchExpenses,
  } = useQuery({
    queryKey: ['ExpensesData'],
    queryFn: async () => {
      const fieldData = getValues();
      const res = await apis.getAllExpenses({
        VENDOR_ID: vendorId,
        filter_startdate:
          fieldData?.fromDate &&
          dayjs(fieldData?.fromDate).format('YYYY-MM-DD'),
        filter_enddate:
          fieldData?.toDate && dayjs(fieldData?.toDate).format('YYYY-MM-DD'),
        start: (currentPage - 1) * 10,
        filter_type: fieldData?.category?.ID,
        search: {value: searchStrings},
      });
      setTotalPages(
        res?.data?.recordsFiltered === 0
          ? 1
          : Math.ceil(res?.data?.recordsFiltered / 10),
      );
      return res?.data?.data;
    },
    enabled: !!vendorId,
  });
  useFocusEffect(
    React.useCallback(() => {
      if (firstTimeRef.current) {
        firstTimeRef.current = false;
        return;
      }
      const fieldData = getValues();
      if (vendorId) {
        refetchExpenses();
        const filters = [
          fieldData?.category,
          fieldData?.fromDate,
          fieldData?.toDate,
        ];
        const selectedCount = filters.reduce(
          (count, filter) => (filter ? count + 1 : count),
          0,
        );
        setSelectedFilterCount(selectedCount);
      }
    }, [currentPage, vendorId, done]),
  );
  const {data: staffListData, isLoading: staffLoading} = useQuery({
    queryKey: ['StaffListData'],
    queryFn: async () => {
      const res = await apis.getAllStaff({
        VENDOR_ID: vendorId,
        STAFF_ID: userId,
      });
      return res?.data?.data;
    },
    enabled: !!vendorId,
  });
  return (
    <BaseView>
      <Loader loading={expensesLoading} />
      <BackButton
        title={'Expenses'}
        titleColor={THEME_COLOR}
        iconColor={THEME_COLOR}
      />
      <ScrollView
        stickyHeaderIndices={[1]}
        ref={scrollViewRef}
        keyboardShouldPersistTaps="handled">
        <CustomButton
          title={'Add Expenses'}
          buttonStyle={{backgroundColor: THEME_COLOR}}
          onPress={() =>
            navigation.navigate(ROUTES.ADD_EXPANSES_SCREEN, {
              staffListData,
              categoryData,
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
          <View
            style={[
              leadStyles.searchBarContainer,
              {
                borderColor: focused ? THEME_COLOR : 'transparent',
                borderWidth: focused ? 1 : 0,
              },
            ]}>
            <SearchBar
              containerStyle={leadStyles.searchBarContainerStyle}
              style={leadStyles.searchBarStyle}
              inputContainerStyle={leadStyles.searchBarInputContainerStyle}
              value={searchStrings}
              onChangeText={txt => setSearchStrings(txt)}
              leftIconContainerStyle={leadStyles.leftContainerStyle}
              placeholder="Search Expenses"
              onFocus={() => setFocused(true)}
              onEndEditing={() => {
                setFocused(false);
                setDone(!done);
              }}
              onClear={() => {
                setDone(!done);
              }}
              returnKeyType="search"
            />
            <TouchableOpacity
              style={leadStyles.filterBtn}
              onPress={() => setModalVisible(true)}>
              <Icon
                size={30}
                name="filter-circle-outline"
                color={SECONDARY}
                type="ionicon"
              />
              <Badge
                value={selectedFilterCount.toString()} // Display the count as a string
                containerStyle={{
                  position: 'absolute',
                  top: 4,
                  right: 10,
                }}
                badgeStyle={{backgroundColor: ERROR_COLOR}}
              />
            </TouchableOpacity>
          </View>
        </View>

        <RenderEmptyData
          myData={expensesData}
          text={'No Expenses found!'}
          textColor={THEME_COLOR}
        />

        <View style={{paddingHorizontal: 12}}>
          {expensesData?.map(item => (
            <ExpenseCard
              key={item?.ID}
              expenseData={item}
              staffListData={staffListData}
              categoryData={categoryData}
              vendorId={vendorId}
              onDelete={() => setDone(!done)}
            />
          ))}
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
                marginBottom: 20,
              }}>
              <Text style={appStyles.title}>Filters</Text>
              <View style={appStyles.rowSpread}>
                <TouchableOpacity
                  onPress={() => {
                    setValue('category', null);
                    setValue('fromDate', null);
                    setValue('toDate', null);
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
                    onPress={() => setCategoryDialog(true)}>
                    <CustomInput
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value && value?.TITLE}
                      placeholder="Select Expense Category"
                      editable={false}
                      rightIcon={{type: 'ant-design', name: 'down', size: 18}}
                      inputContainerStyle={leadStyles.inputContainerStyle}
                    />
                  </TouchableOpacity>
                )}
                name="category"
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
                    onPress={() => setOpenFromDatePicker(true)}>
                    <CustomInput
                      onChangeText={onChange}
                      onBlur={onBlur}
                      value={value && dayjs(value).format('YYYY-MM-DD')}
                      editable={false}
                      placeholder="From Date"
                      inputContainerStyle={leadStyles.inputContainerStyle}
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
                    onPress={() => setOpenToDatePicker(true)}>
                    <CustomInput
                      onChangeText={onChange}
                      onBlur={onBlur}
                      value={value && dayjs(value).format('YYYY-MM-DD')}
                      placeholder="To Date"
                      editable={false}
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
      <SingleSelectDialog2
        visible={categoryDialog}
        toggle={toggleCategoryDialog}
        data={categoryData}
        setValue={data => setValue('category', data)}
        title={'Category'}
        name_title={'TITLE'}
      />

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
    </BaseView>
  );
};
export default ExpansesScreen;
