import {ScrollView} from 'react-native';
import React, {useEffect, useState} from 'react';
import BaseView from '../../../../components/baseView';
import {
  BACKGROUNDCOLOR,
  ERROR_COLOR,
  SECONDARY,
  THEME_COLOR,
  appStyles,
} from '../../../../theme';
import {useNavigation} from '@react-navigation/native';
import {TouchableOpacity} from 'react-native';
import {leadStyles} from '../Leads/myLeads';
import {Badge, Icon, ListItem, SearchBar} from '@rneui/themed';
import {View} from 'react-native';
import {projectStyles} from '../Projects/projects';
import CustomButton from '../../../../components/customButton';
import {Modal} from 'react-native';
import Text from '../../../../components/customText';
import CustomInput from '../../../../components/customInput';
import {useCrmStore} from '../../../../store/useCrmStore';
import {STORAGE_KEYS, getData} from '../../../../service/local_storage';
import Loader from '../../../../components/loader';
import {STATUS} from '../../../../constants';
import {RenderEmptyData} from '../../../../components/renderEmptyData';
import {showErrorToast} from '../../../../utils/ToastManager';

const GroupCard = ({groupData, loginData, isAdmin, fallback}) => {
  const deleteRow = useCrmStore(s => s.deleteRow);

  return (
    <>
      <ListItem.Swipeable
        rightContent={
          isAdmin
            ? reset => (
                <TouchableOpacity
                  onPress={() => {
                    const params = {
                      VENDOR_ID: loginData?.company_id,
                      ID: groupData?.ID,
                    };
                    deleteRow('deletearow/itemgroup', params);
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
          <Text pt={20} pb={20} ml={20} style={appStyles.title}>
            {groupData?.TITLE}
          </Text>
        </View>
      </ListItem.Swipeable>
      <View style={{height: 20}} />
    </>
  );
};

const GroupItemsScreen = () => {
  const navigation = useNavigation();
  const [searchStrings, setSearchStrings] = useState(null);
  const [focused, setFocused] = useState(false);
  const [done, setDone] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [grpTitle, setGrpTitle] = useState('');
  const deleteRowStatus = useCrmStore(s => s.deleteRowStatus);

  const getAllItemGroups = useCrmStore(s => s.getAllItemGroups);
  const itemsGroupsData = useCrmStore(s => s.itemsGroupsData);
  const getItemGroupStatus = useCrmStore(s => s.getItemGroupStatus);
  const [loginData, setLoginData] = useState(null);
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
  const addGroupItem = useCrmStore(s => s.addGroupItem);
  const addGroupStatus = useCrmStore(s => s.addGroupStatus);
  useEffect(() => {
    if (loginData) {
      getAllItemGroups({
        VENDOR_ID: loginData?.company_id,
        search: {value: searchStrings},
      });
    }
  }, [done, deleteRowStatus, addGroupStatus]);

  const onSubmit = () => {
    if (!grpTitle) {
      showErrorToast('Title is required');
    } else {
      addGroupItem({
        VENDOR_ID: loginData?.company_id,
        TITLE: grpTitle,
      });
      setModalVisible(false);
      setGrpTitle(null);
    }
  };
  return (
    <BaseView>
      <Loader loading={getItemGroupStatus === STATUS.FETCHING} />
      <ScrollView stickyHeaderIndices={[1]}>
        {loginData?.employer_position_id === 'admin' ? (
          <CustomButton
            title={'Add Group Item'}
            buttonStyle={{backgroundColor: THEME_COLOR}}
            onPress={() => {
              setModalVisible(true);
            }}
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
              containerStyle={[
                leadStyles.searchBarContainerStyle,
                {width: '100%', borderRadius: 30},
              ]}
              style={leadStyles.searchBarStyle}
              inputContainerStyle={leadStyles.searchBarInputContainerStyle}
              value={searchStrings}
              onChangeText={txt => setSearchStrings(txt)}
              leftIconContainerStyle={leadStyles.leftContainerStyle}
              placeholder="Search Group Item"
              onFocus={() => setFocused(true)}
              onEndEditing={() => {
                setFocused(false);
                setDone(!done);
              }}
              returnKeyType="search"
            />
          </View>
        </View>
        <RenderEmptyData
          myData={itemsGroupsData}
          textColor={THEME_COLOR}
          text={'No Items Found'}
        />

        <View style={{paddingHorizontal: 12}}>
          {itemsGroupsData?.map(item => (
            <GroupCard
              key={item?.ID}
              groupData={item}
              isAdmin={loginData?.employer_position_id === 'admin'}
              loginData={loginData}
            />
          ))}
        </View>
        <Modal
          animationType="slide"
          transparent={true}
          visible={modalVisible}
          onRequestClose={() => setModalVisible(false)}>
          <TouchableOpacity
            style={[
              leadStyles.modalContainer,
              {flex: 1, justifyContent: 'center'},
            ]}
            onPress={() => setModalVisible(false)}>
            <TouchableOpacity
              style={[leadStyles.modal, {flex: 0, paddingHorizontal: 20}]}
              activeOpacity={1}>
              <Text style={appStyles.title} mt={16} mb={16}>
                Add Group Item
              </Text>
              <CustomInput
                onChangeText={txt => setGrpTitle(txt)}
                value={grpTitle}
                placeholder="Group Title"
                label="Group Title"
                inputContainerStyle={leadStyles.inputContainerStyle}
                // containerStyle={{marginHorizontal: 20}}
              />
              <CustomButton
                title={'Submit'}
                containerStyle={{alignSelf: 'center', marginBottom: 20}}
                buttonStyle={{backgroundColor: THEME_COLOR}}
                onPress={onSubmit}
              />
            </TouchableOpacity>
          </TouchableOpacity>
        </Modal>
      </ScrollView>
    </BaseView>
  );
};

export default GroupItemsScreen;
