/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable react-hooks/exhaustive-deps */
import {ScrollView} from 'react-native';
import React, {useEffect, useState} from 'react';
import BaseView from '../../../../components/baseView';
import {
  BACKGROUNDCOLOR,
  ERROR_COLOR,
  GRAY_COLOR,
  SECONDARY,
  SUCCESS_COLOR,
  THEME_COLOR,
  WARNING_COLOR,
  appStyles,
} from '../../../../theme';
import CustomButton from '../../../../components/customButton';
import {useNavigation} from '@react-navigation/native';
import {TouchableOpacity} from 'react-native';
import {leadStyles} from '../Leads/myLeads';
import {Icon, ListItem, SearchBar} from '@rneui/themed';
import {View} from 'react-native';
import {CardItem} from '../../../../components/cardItem';
import {projectStyles} from '../Projects/projects';
import {useCrmStore} from '../../../../store/useCrmStore';
import {STORAGE_KEYS, getData} from '../../../../service/local_storage';
import Loader from '../../../../components/loader';
import {STATUS} from '../../../../constants';
import {RenderEmptyData} from '../../../../components/renderEmptyData';
import {ROUTES} from '../../../../navigation/routes';
import {Badge} from '@rneui/base';
import {GroupSelectDialog} from '../../../../components/staffSelectDialog';
import {Modal} from 'react-native';
import Text from '../../../../components/customText';
import CustomInput from '../../../../components/customInput';

const ItemCard = ({itemData, isAdmin, loginData}) => {
  const navigation = useNavigation();
  const deleteRow = useCrmStore(s => s.deleteRow);

  return (
    <>
      <ListItem.Swipeable
        leftContent={
          isAdmin
            ? reset => (
                <TouchableOpacity
                  onPress={() => {
                    navigation.navigate(ROUTES.EDIT_ITEM_SCREEN, {
                      itemData,
                      isAdmin,
                      loginData,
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
              )
            : null
        }
        rightContent={
          isAdmin
            ? reset => (
                <TouchableOpacity
                  onPress={() => {
                    const params = {
                      VENDOR_ID: loginData?.company_id,
                      ID: itemData?.ID,
                    };
                    deleteRow('deletearow/saleitem', params);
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
          <CardItem
            placeholder={'Item Title'}
            value={itemData?.TITLE}
            placeholderColor={GRAY_COLOR}
            valueColor={THEME_COLOR}
          />
          <CardItem
            placeholder={'Description'}
            value={itemData?.DESCRIPTION}
            placeholderColor={GRAY_COLOR}
            valueColor={THEME_COLOR}
          />
          <CardItem
            placeholder={'Rate'}
            value={`₹${itemData?.RATE}`}
            placeholderColor={GRAY_COLOR}
            valueColor={THEME_COLOR}
          />
          {itemData?.TAX1 && (
            <CardItem
              placeholder={'Tax'}
              value={`${itemData?.TAX1}%`}
              placeholderColor={GRAY_COLOR}
              valueColor={THEME_COLOR}
            />
          )}

          <CardItem
            placeholder={'Group Name'}
            value={itemData?.GROUP_NAME}
            placeholderColor={GRAY_COLOR}
            valueColor={THEME_COLOR}
          />
        </View>
      </ListItem.Swipeable>
      <View style={{height: 20}} />
    </>
  );
};

const ItemsScreen = () => {
  const navigation = useNavigation();
  const [searchStrings, setSearchStrings] = useState(null);
  const [focused, setFocused] = useState(false);
  const [done, setDone] = useState(false);
  const [loginData, setLoginData] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const getAllSaleItems = useCrmStore(s => s.getAllSaleItems);
  const getItemsStatus = useCrmStore(s => s.getItemsStatus);
  const saleItemsData = useCrmStore(s => s.saleItemsData);
  const deleteRowStatus = useCrmStore(s => s.deleteRowStatus);
  const addItemStatus = useCrmStore(s => s.addItemStatus);
  const editItemStatus = useCrmStore(s => s.editItemStatus);

  const [selectedGroup, setSelectedGroup] = useState(null);
  const [groupDialog, setGroupDialog] = useState(false);
  const toggleGroupDialog = () => setGroupDialog(!groupDialog);

  const getAllItemGroups = useCrmStore(s => s.getAllItemGroups);
  const itemsGroupsData = useCrmStore(s => s.itemsGroupsData);

  const [selectedFilterCount, setSelectedFilterCount] = useState(0);

  useEffect(() => {
    getData(STORAGE_KEYS.LOGIN_DATA)
      .then(retrievedData => {
        if (retrievedData) {
          setLoginData(retrievedData);
        } else {
        }
      })
      .catch(error => {});
  }, []);

  useEffect(() => {
    if (loginData) {
      getAllItemGroups({
        VENDOR_ID: loginData?.company_id,
      });
      getAllSaleItems({
        VENDOR_ID: loginData?.company_id,
        search: {value: searchStrings},
        filter_group: selectedGroup?.ID,
        length: 2000,
      });
      const filters = [selectedGroup];

      // Step 3: Use reduce on the array to count selected filters
      const selectedCount = filters.reduce(
        (count, filter) => (filter ? count + 1 : count),
        0,
      );

      setSelectedFilterCount(selectedCount);
    }
  }, [loginData, done, deleteRowStatus, addItemStatus, editItemStatus]);

  return (
    <BaseView>
      <Loader loading={getItemsStatus === STATUS.FETCHING} />
      <ScrollView stickyHeaderIndices={[1]}>
        {loginData?.employer_position_id === 'admin' ? (
          <CustomButton
            title={'Add New Item'}
            buttonStyle={{backgroundColor: THEME_COLOR}}
            onPress={() => navigation.navigate(ROUTES.ADD_ITEM_SCREEN)}
            containerStyle={{marginHorizontal: 30}}
          />
        ) : (
          <View />
        )}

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
              placeholder="Search Item"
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
          myData={saleItemsData}
          textColor={THEME_COLOR}
          text={'No Items Found'}
        />

        <View style={{paddingHorizontal: 12}}>
          {saleItemsData?.map(item => (
            <ItemCard
              key={item?.ID}
              itemData={item}
              isAdmin={loginData?.employer_position_id === 'admin'}
              loginData={loginData}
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
              }}>
              <Text style={appStyles.title}>Filters</Text>
              <View style={appStyles.rowSpread}>
                <TouchableOpacity
                  onPress={() => {
                    setSelectedGroup(null);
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

            <TouchableOpacity
              style={{
                ...leadStyles.containerStyle,
                marginTop: 40,
                marginHorizontal: 16,
              }}
              onPress={() => {
                setGroupDialog(true);
              }}>
              <CustomInput
                // onChangeText={onChange}
                value={selectedGroup?.TITLE}
                placeholder="Group"
                editable={false}
                rightIcon={{
                  type: 'ant-design',
                  name: 'down',
                  size: 18,
                }}
                inputContainerStyle={leadStyles.inputContainerStyle}
              />
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
      <GroupSelectDialog
        visible={groupDialog}
        toggle={toggleGroupDialog}
        data={itemsGroupsData}
        setValue={() => {}}
        setSelectedValue={setSelectedGroup}
      />
    </BaseView>
  );
};

export default ItemsScreen;
