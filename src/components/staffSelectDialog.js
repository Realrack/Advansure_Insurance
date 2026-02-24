import React, {useEffect, useState} from 'react';
import {toLower} from 'lodash';
import {Dialog, Icon, ListItem} from '@rneui/themed';
import CustomInput from './customInput';
import {
  THEME_COLOR,
  PRIMARY_MEDIUM,
  PRIMARY_SEMIBOLD,
  TEXT_SECONDARY,
  WHITE,
  PRIMARY,
  appStyles,
  ERROR_COLOR,
  TEXT_COLOR_SECONDARY,
} from '../theme';
import {ActivityIndicator, View, StyleSheet} from 'react-native';
import {FlatList} from 'react-native';
import {TouchableOpacity} from 'react-native';
import {RenderEmptyData} from './renderEmptyData';
import {filter} from 'lodash';
import Text from './customText';

export const RelatedToData = ['lead', 'customer'];
export const LeadData = [
  'G - 7575811153',
  'TEst1 - 7865678980',
  'Kunal Grover - +91-9717222374',
  'Sarfaraz - +91-9663409706',
  'Vishwajeet K.R - +91-7087645796',
  'Devendra Jadav - +91-9104035624',
  'Jasper - +91-9079264666',
  'Ankit Kumar - +91-7050632919',
  'Sandeep Kumar - +91-8825139967',
  'Devesh Mishra - +91-9369909548',
  'Rohit - +91-9548388797',
  'Rocky Murli - +91-9893569954',
  'Yogesh Sharma - +91-8741009775',
  'Dharmesh Valdoriya - +91-7405556710',
  'Gaurav Jain - +91-9610366664',
  'Imamhusen Patil - +91-8050182453',
  'Ritik - 9865785420',
  'Anand - 9658745210',
  'jay - 8545120147',
  'himashu - 8787879090',
  'Mukesh Choudhary - 9929178030',
  'SURESH KUMAR MOHAN LAL - +91-9116893481',
  'Rajesh Soni - +91-9460785071',
  'Imran Miyan - +91-9743856863',
  'Ramroop - +91-9005181786',
  'khushi khandelwal - 9828076622',
  'Super man - 9988776655',
];
export const CustomerData = [
  'Ankit Kumar - +91-7050632919',
  'Sandeep Kumar - +91-8825139967',
  'Devesh Mishra - +91-9369909548',
  'Rohit - +91-9548388797',
  'Rocky Murli - +91-9893569954',
  'Yogesh Sharma - +91-8741009775',
  'Dharmesh Valdoriya - +91-7405556710',
  'Gaurav Jain - +91-9610366664',
  'Imamhusen Patil - +91-8050182453',
  'Ritik - 9865785420',
  'Anand - 9658745210',
  'jay - 8545120147',
];
export const ProposalStatus = [
  'Draft',
  'Sent',
  'Open',
  'Revised',
  'Declined',
  'Accepted',
];
export const CountryData = ['India'];
export const GroupData = ['HI', 'Interior', 'Rooftop Structure'];
export const AddItem = [
  'Solar Water',
  'Usage/Application - Solar Pump Module Mounting',
  'Gas Cylinder',
  'Dubai Tour Pack',
  'Stair',
];
export const ShowasData = ['Qty', 'Hours', 'Qty/hours'];
export const TaxData = ['CGST & SGST', 'IGST'];
export const PaymentModes = ['Bank', 'PayU money', 'Paytm', 'UPI'];
export const RepeatData = [
  {
    ID: '1',
    TITLE: 'Daily',
  },
  {
    ID: '7',
    TITLE: 'Week',
  },
  {
    ID: '14',
    TITLE: '2 Weeks',
  },
  {
    ID: '30',
    TITLE: '1 Month',
  },
  {
    ID: '60',
    TITLE: '2 Months',
  },
  {
    ID: '90',
    TITLE: '3 Months',
  },
  {
    ID: '180',
    TITLE: '6 Months',
  },
  {
    ID: '365',
    TITLE: '1 Year',
  },
];

export const StaffSelectDialog = ({
  visible,
  toggle,
  data,
  setValue,
  setSelectedValue,
  loading,
  onChange,
  isChange,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d => toLower(d.NAME).includes(toLower(searchKey))),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <Dialog.Title
        title="Select Staff"
        titleStyle={{
          fontFamily: PRIMARY_SEMIBOLD,
          color: THEME_COLOR,
        }}
      />
      <CustomInput
        onChangeText={txt => setSearchKey(txt)}
        value={searchKey}
        placeholder="Search Staff"
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_SECONDARY,
        }}
      />
      <RenderEmptyData myData={filteredList} textColor={THEME_COLOR} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={THEME_COLOR} />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainerStyle}
          keyboardShouldPersistTaps="handled"
          renderItem={({item}) => (
            <TouchableOpacity
              onPress={() => {
                setValue(item);
                setSelectedValue(item);
                setSearchKey('');
                toggle();
                if (isChange) {
                  onChange(item?.ID);
                }
              }}>
              <ListItem
                containerStyle={styles.listItemContainerSyle}
                onPress={() => {
                  setValue('staffToAssign', item);
                  setSelectedValue(item);
                  setSearchKey('');
                  toggle();
                  if (isChange) {
                    onChange(item?.ID);
                  }
                }}>
                <ListItem.Content>
                  <ListItem.Title style={styles.titleStyle}>
                    {`${item?.NAME}`}
                  </ListItem.Title>
                </ListItem.Content>
              </ListItem>
            </TouchableOpacity>
          )}
        />
      )}
    </Dialog>
  );
};
export const VisitorSelectDialog = ({
  visible,
  toggle,
  data,
  setValue,
  setSelectedValue,
  loading,
  onChange,
  isChange,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d => toLower(d.NAME).includes(toLower(searchKey))),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <Dialog.Title
        title="Select Staff"
        titleStyle={{
          fontFamily: PRIMARY_SEMIBOLD,
          color: THEME_COLOR,
        }}
      />
      <CustomInput
        onChangeText={txt => setSearchKey(txt)}
        value={searchKey}
        placeholder="Search Staff"
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_SECONDARY,
        }}
      />
      <RenderEmptyData myData={filteredList} textColor={THEME_COLOR} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={THEME_COLOR} />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainerStyle}
          keyboardShouldPersistTaps="handled"
          renderItem={({item}) => (
            <TouchableOpacity
              onPress={() => {
                setValue(item);
                setSelectedValue(item);
                setSearchKey('');
                toggle();
                if (isChange) {
                  onChange(item?.ID);
                }
              }}>
              <ListItem
                containerStyle={styles.listItemContainerSyle}
                onPress={() => {
                  setValue('visitedBy', item);
                  setSelectedValue(item);
                  setSearchKey('');
                  toggle();
                  if (isChange) {
                    onChange(item?.ID);
                  }
                }}>
                <ListItem.Content>
                  <ListItem.Title style={styles.titleStyle}>
                    {`${item?.NAME}`}
                  </ListItem.Title>
                </ListItem.Content>
              </ListItem>
            </TouchableOpacity>
          )}
        />
      )}
    </Dialog>
  );
};
export const SourceSelectDialog = ({
  visible,
  toggle,
  data,
  setValue,
  setSelectedValue,
  loading,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d => toLower(d?.TITLE).includes(toLower(searchKey))),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <Dialog.Title
        title="Select Source"
        titleStyle={{
          fontFamily: PRIMARY_SEMIBOLD,
          color: THEME_COLOR,
        }}
      />
      <CustomInput
        onChangeText={txt => setSearchKey(txt)}
        value={searchKey}
        placeholder="Search Source"
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_SECONDARY,
        }}
      />
      <RenderEmptyData myData={filteredList} textColor={THEME_COLOR} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={THEME_COLOR} />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainerStyle}
          keyboardShouldPersistTaps="handled"
          renderItem={({item}) => (
            <TouchableOpacity
              onPress={() => {
                setValue(item);
                setSelectedValue(item);
                setSearchKey('');
                toggle();
              }}>
              <ListItem
                containerStyle={styles.listItemContainerSyle}
                onPress={() => {
                  setValue('source', item);
                  setSelectedValue(item);
                  setSearchKey('');
                  toggle();
                }}>
                <ListItem.Content>
                  <ListItem.Title style={styles.titleStyle}>
                    {`${item?.TITLE}`}
                  </ListItem.Title>
                </ListItem.Content>
              </ListItem>
            </TouchableOpacity>
          )}
        />
      )}
    </Dialog>
  );
};
export const StatusSelectDialog = ({
  visible,
  toggle,
  data,
  setValue,
  setSelectedValue,
  loading,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d => toLower(d.TITLE).includes(toLower(searchKey))),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <View style={appStyles.rowSpread}>
        <Dialog.Title
          title="Select Status"
          titleStyle={{
            fontFamily: PRIMARY_SEMIBOLD,
            color: THEME_COLOR,
          }}
        />
        <TouchableOpacity
          onPress={toggle}
          style={{
            backgroundColor: WHITE,
            padding: 8,
            alignSelf: 'flex-start',
            borderRadius: 10,
            marginBottom: 5,
          }}>
          <Text color={ERROR_COLOR} ff={PRIMARY_SEMIBOLD}>
            Close
          </Text>
        </TouchableOpacity>
      </View>
      <CustomInput
        onChangeText={txt => setSearchKey(txt)}
        value={searchKey}
        placeholder="Search Status"
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_SECONDARY,
        }}
      />
      <RenderEmptyData myData={filteredList} textColor={THEME_COLOR} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={THEME_COLOR} />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainerStyle}
          keyboardShouldPersistTaps="handled"
          renderItem={({item}) => (
            <TouchableOpacity
              onPress={() => {
                setValue(item);
                setSelectedValue(item);
                setSearchKey('');
                toggle();
              }}>
              <ListItem
                containerStyle={styles.listItemContainerSyle}
                onPress={() => {
                  setValue('status', item);
                  setSelectedValue(item);
                  setSearchKey('');
                  toggle();
                }}>
                <ListItem.Content>
                  <ListItem.Title style={styles.titleStyle}>
                    {`${item?.TITLE}`}
                  </ListItem.Title>
                </ListItem.Content>
              </ListItem>
            </TouchableOpacity>
          )}
        />
      )}
    </Dialog>
  );
};
export const StatusSelectDialog2 = ({
  visible,
  toggle,
  data,
  setValue,
  setSelectedValue,
  loading,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d => toLower(d).includes(toLower(searchKey))),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <View style={appStyles.rowSpread}>
        <Dialog.Title
          title="Select Status"
          titleStyle={{
            fontFamily: PRIMARY_SEMIBOLD,
            color: THEME_COLOR,
          }}
        />
        <TouchableOpacity
          onPress={toggle}
          style={{
            backgroundColor: WHITE,
            padding: 8,
            alignSelf: 'flex-start',
            borderRadius: 10,
            marginBottom: 5,
          }}>
          <Text color={ERROR_COLOR} ff={PRIMARY_SEMIBOLD}>
            Close
          </Text>
        </TouchableOpacity>
      </View>
      <CustomInput
        onChangeText={txt => setSearchKey(txt)}
        value={searchKey}
        placeholder="Search Status"
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_SECONDARY,
        }}
      />
      <RenderEmptyData myData={filteredList} textColor={THEME_COLOR} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={THEME_COLOR} />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainerStyle}
          keyboardShouldPersistTaps="handled"
          renderItem={({item}) => (
            <TouchableOpacity
              onPress={() => {
                setValue(item);
                setSelectedValue(item);
                setSearchKey('');
                toggle();
              }}>
              <ListItem
                containerStyle={styles.listItemContainerSyle}
                onPress={() => {
                  setValue('status', item);
                  setSelectedValue(item);
                  setSearchKey('');
                  toggle();
                }}>
                <ListItem.Content>
                  <ListItem.Title style={styles.titleStyle}>
                    {`${item}`}
                  </ListItem.Title>
                </ListItem.Content>
              </ListItem>
            </TouchableOpacity>
          )}
        />
      )}
    </Dialog>
  );
};
export const TaskStatusSelectDialog = ({
  visible,
  toggle,
  data,
  setValue,
  setSelectedValue,
  loading,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d => toLower(d.name).includes(toLower(searchKey))),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <View style={appStyles.rowSpread}>
        <Dialog.Title
          title="Select Status"
          titleStyle={{
            fontFamily: PRIMARY_SEMIBOLD,
            color: THEME_COLOR,
          }}
        />
        <TouchableOpacity
          onPress={toggle}
          style={{
            backgroundColor: WHITE,
            padding: 8,
            alignSelf: 'flex-start',
            borderRadius: 10,
            marginBottom: 5,
          }}>
          <Text color={ERROR_COLOR} ff={PRIMARY_SEMIBOLD}>
            Close
          </Text>
        </TouchableOpacity>
      </View>
      <CustomInput
        onChangeText={txt => setSearchKey(txt)}
        value={searchKey}
        placeholder="Search Status"
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_SECONDARY,
        }}
      />
      <RenderEmptyData myData={filteredList} textColor={THEME_COLOR} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={THEME_COLOR} />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainerStyle}
          keyboardShouldPersistTaps="handled"
          renderItem={({item}) => (
            <TouchableOpacity
              onPress={() => {
                setValue(item);
                setSelectedValue(item);
                setSearchKey('');
                toggle();
              }}>
              <ListItem
                containerStyle={styles.listItemContainerSyle}
                onPress={() => {
                  setValue('status', item);
                  setSelectedValue(item);
                  setSearchKey('');
                  toggle();
                }}>
                <ListItem.Content>
                  <ListItem.Title style={styles.titleStyle}>
                    {`${item?.name}`}
                  </ListItem.Title>
                </ListItem.Content>
              </ListItem>
            </TouchableOpacity>
          )}
        />
      )}
    </Dialog>
  );
};
export const LeadStatusSelectDialog = ({
  visible,
  toggle,
  data,
  setValue,
  setSelectedValue,
  loading,
  leadStatus,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d => toLower(d?.TITLE).includes(toLower(searchKey))),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <View style={appStyles.rowSpread}>
        <Dialog.Title
          title="Select Lead Status"
          titleStyle={{
            fontFamily: PRIMARY_SEMIBOLD,
            color: THEME_COLOR,
          }}
        />
        <TouchableOpacity
          onPress={toggle}
          style={{
            backgroundColor: WHITE,
            padding: 8,
            alignSelf: 'flex-start',
            borderRadius: 10,
            marginBottom: 5,
          }}>
          <Text color={ERROR_COLOR} ff={PRIMARY_SEMIBOLD}>
            Close
          </Text>
        </TouchableOpacity>
      </View>
      <CustomInput
        onChangeText={txt => setSearchKey(txt)}
        value={searchKey}
        placeholder="Search Lead Status"
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_SECONDARY,
        }}
      />
      <RenderEmptyData myData={filteredList} textColor={THEME_COLOR} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={THEME_COLOR} />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainerStyle}
          keyboardShouldPersistTaps="handled"
          renderItem={({item}) => (
            <TouchableOpacity
              onPress={() => {
                setValue(item);
                setSelectedValue(item);
                setSearchKey('');
                toggle();
              }}>
              <ListItem
                containerStyle={styles.listItemContainerSyle}
                onPress={() => {
                  setValue('leadStatus', item);
                  setSelectedValue(item);
                  setSearchKey('');
                  toggle();
                }}>
                <ListItem.Content>
                  <ListItem.Title style={styles.titleStyle}>
                    {`${item?.TITLE}`}
                  </ListItem.Title>
                </ListItem.Content>
              </ListItem>
            </TouchableOpacity>
          )}
        />
      )}
    </Dialog>
  );
};
export const YearSelectDialog = ({
  visible,
  toggle,
  data,
  setValue,
  setSelectedValue,
  loading,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d =>
          toLower(d.FINANCIAL_YEAR).includes(toLower(searchKey)),
        ),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <Dialog.Title
        title="Select Financial Year"
        titleStyle={{
          fontFamily: PRIMARY_SEMIBOLD,
          color: THEME_COLOR,
        }}
      />
      <CustomInput
        onChangeText={txt => setSearchKey(txt)}
        value={searchKey}
        placeholder="Search Financial Year"
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_SECONDARY,
        }}
      />
      <RenderEmptyData myData={filteredList} textColor={THEME_COLOR} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={THEME_COLOR} />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainerStyle}
          keyboardShouldPersistTaps="handled"
          renderItem={({item}) => (
            <TouchableOpacity
              onPress={() => {
                setValue(item);
                setSelectedValue(item);
                setSearchKey('');
                toggle();
              }}>
              <ListItem
                containerStyle={styles.listItemContainerSyle}
                onPress={() => {
                  setValue('financialYear', item);
                  setSelectedValue(item);
                  setSearchKey('');
                  toggle();
                }}>
                <ListItem.Content>
                  <ListItem.Title style={styles.titleStyle}>
                    {`${item?.FINANCIAL_YEAR}`}
                  </ListItem.Title>
                </ListItem.Content>
              </ListItem>
            </TouchableOpacity>
          )}
        />
      )}
    </Dialog>
  );
};
export const RelatedToSelectDialog = ({
  visible,
  toggle,
  data,
  setValue,
  setSelectedValue,
  loading,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d => toLower(d).includes(toLower(searchKey))),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <Dialog.Title
        title="Select Type"
        titleStyle={{
          fontFamily: PRIMARY_SEMIBOLD,
          color: THEME_COLOR,
        }}
      />
      <CustomInput
        onChangeText={txt => setSearchKey(txt)}
        value={searchKey}
        placeholder="Search Type"
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_SECONDARY,
        }}
      />
      <RenderEmptyData myData={filteredList} textColor={THEME_COLOR} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={THEME_COLOR} />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainerStyle}
          keyboardShouldPersistTaps="handled"
          renderItem={({item}) => (
            <TouchableOpacity
              onPress={() => {
                setValue(item);
                setSelectedValue(item);
                setSearchKey('');
                toggle();
              }}>
              <ListItem
                containerStyle={styles.listItemContainerSyle}
                onPress={() => {
                  setValue('relatedTo', item);
                  setSelectedValue(item);
                  setSearchKey('');
                  toggle();
                }}>
                <ListItem.Content>
                  <ListItem.Title style={styles.titleStyle}>
                    {`${item}`}
                  </ListItem.Title>
                </ListItem.Content>
              </ListItem>
            </TouchableOpacity>
          )}
        />
      )}
    </Dialog>
  );
};
export const PrioritySelectDialog = ({
  visible,
  toggle,
  data,
  setValue,
  setSelectedValue,
  loading,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d => toLower(d).includes(toLower(searchKey))),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <Dialog.Title
        title="Select Priority"
        titleStyle={{
          fontFamily: PRIMARY_SEMIBOLD,
          color: THEME_COLOR,
        }}
      />
      <CustomInput
        onChangeText={txt => setSearchKey(txt)}
        value={searchKey}
        placeholder="Search Priority"
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_SECONDARY,
        }}
      />
      <RenderEmptyData myData={filteredList} textColor={THEME_COLOR} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={THEME_COLOR} />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainerStyle}
          keyboardShouldPersistTaps="handled"
          renderItem={({item}) => (
            <TouchableOpacity
              onPress={() => {
                setValue(item);
                setSelectedValue(item);
                setSearchKey('');
                toggle();
              }}>
              <ListItem
                containerStyle={styles.listItemContainerSyle}
                onPress={() => {
                  setValue('priority', item);
                  setSelectedValue(item);
                  setSearchKey('');
                  toggle();
                }}>
                <ListItem.Content>
                  <ListItem.Title style={styles.titleStyle}>
                    {`${item}`}
                  </ListItem.Title>
                </ListItem.Content>
              </ListItem>
            </TouchableOpacity>
          )}
        />
      )}
    </Dialog>
  );
};
export const RepeatSelectDialog = ({
  visible,
  toggle,
  data,
  setValue,
  setSelectedValue,
  loading,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d => toLower(d.TITLE).includes(toLower(searchKey))),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <Dialog.Title
        title="Select Repetation"
        titleStyle={{
          fontFamily: PRIMARY_SEMIBOLD,
          color: THEME_COLOR,
        }}
      />
      <CustomInput
        onChangeText={txt => setSearchKey(txt)}
        value={searchKey}
        placeholder="Search Repetation"
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_SECONDARY,
        }}
      />
      <RenderEmptyData myData={filteredList} textColor={THEME_COLOR} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={THEME_COLOR} />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainerStyle}
          keyboardShouldPersistTaps="handled"
          renderItem={({item}) => (
            <TouchableOpacity
              onPress={() => {
                setValue(item);
                setSelectedValue(item);
                setSearchKey('');
                toggle();
              }}>
              <ListItem
                containerStyle={styles.listItemContainerSyle}
                onPress={() => {
                  setValue('repeatOn', item);
                  setSelectedValue(item);
                  setSearchKey('');
                  toggle();
                }}>
                <ListItem.Content>
                  <ListItem.Title style={styles.titleStyle}>
                    {`${item?.TITLE}`}
                  </ListItem.Title>
                </ListItem.Content>
              </ListItem>
            </TouchableOpacity>
          )}
        />
      )}
    </Dialog>
  );
};
export const LeadSelectDialog = ({
  visible,
  toggle,
  data,
  setValue,
  setSelectedValue,
  loading,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d => toLower(d.NAME).includes(toLower(searchKey))),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <Dialog.Title
        title="Select Lead"
        titleStyle={{
          fontFamily: PRIMARY_SEMIBOLD,
          color: THEME_COLOR,
        }}
      />
      <CustomInput
        onChangeText={txt => setSearchKey(txt)}
        value={searchKey}
        placeholder="Search Lead"
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_SECONDARY,
        }}
      />
      <RenderEmptyData myData={filteredList} textColor={THEME_COLOR} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={THEME_COLOR} />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainerStyle}
          keyboardShouldPersistTaps="handled"
          renderItem={({item}) => (
            <TouchableOpacity
              onPress={() => {
                setValue(item);
                setSelectedValue(item);
                setSearchKey('');
                toggle();
              }}>
              <ListItem
                containerStyle={styles.listItemContainerSyle}
                onPress={() => {
                  setValue('leadData', item);
                  setSelectedValue(item);
                  setSearchKey('');
                  toggle();
                }}>
                <ListItem.Content>
                  <ListItem.Title style={styles.titleStyle}>
                    {`${item?.NAME} - ${item?.PHONE}`}
                  </ListItem.Title>
                </ListItem.Content>
              </ListItem>
            </TouchableOpacity>
          )}
        />
      )}
    </Dialog>
  );
};
export const CustomerSelectDialog = ({
  visible,
  toggle,
  data,
  setValue,
  setSelectedValue,
  loading,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d => toLower(d.NAME).includes(toLower(searchKey))),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <Dialog.Title
        title="Select Customer"
        titleStyle={{
          fontFamily: PRIMARY_SEMIBOLD,
          color: THEME_COLOR,
        }}
      />
      <CustomInput
        onChangeText={txt => setSearchKey(txt)}
        value={searchKey}
        placeholder="Search Customer"
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_SECONDARY,
        }}
      />
      <RenderEmptyData myData={filteredList} textColor={THEME_COLOR} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={THEME_COLOR} />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainerStyle}
          keyboardShouldPersistTaps="handled"
          renderItem={({item}) => (
            <TouchableOpacity
              onPress={() => {
                setValue(item);
                setSelectedValue(item);
                setSearchKey('');
                toggle();
              }}>
              <ListItem
                containerStyle={styles.listItemContainerSyle}
                onPress={() => {
                  setValue('customerData', item);
                  setSelectedValue(item);
                  setSearchKey('');
                  toggle();
                }}>
                <ListItem.Content>
                  <ListItem.Title style={styles.titleStyle}>
                    {`${item?.NAME} - ${item?.PHONE}`}
                  </ListItem.Title>
                </ListItem.Content>
              </ListItem>
            </TouchableOpacity>
          )}
        />
      )}
    </Dialog>
  );
};
export const ProposalStatusSelectDialog = ({
  visible,
  toggle,
  data,
  setValue,
  setSelectedValue,
  loading,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d => toLower(d).includes(toLower(searchKey))),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <Dialog.Title
        title="Select Status"
        titleStyle={{
          fontFamily: PRIMARY_SEMIBOLD,
          color: THEME_COLOR,
        }}
      />
      <CustomInput
        onChangeText={txt => setSearchKey(txt)}
        value={searchKey}
        placeholder="Search Status"
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_SECONDARY,
        }}
      />
      <RenderEmptyData myData={filteredList} textColor={THEME_COLOR} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={THEME_COLOR} />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainerStyle}
          keyboardShouldPersistTaps="handled"
          renderItem={({item}) => (
            <TouchableOpacity
              onPress={() => {
                setValue(item);
                setSelectedValue(item);
                setSearchKey('');
                toggle();
              }}>
              <ListItem
                containerStyle={styles.listItemContainerSyle}
                onPress={() => {
                  setValue('proposalStatus', item);
                  setSelectedValue(item);
                  setSearchKey('');
                  toggle();
                }}>
                <ListItem.Content>
                  <ListItem.Title style={styles.titleStyle}>
                    {`${item}`}
                  </ListItem.Title>
                </ListItem.Content>
              </ListItem>
            </TouchableOpacity>
          )}
        />
      )}
    </Dialog>
  );
};
export const CountrySelectDialog = ({
  visible,
  toggle,
  data,
  setValue,
  setSelectedValue,
  loading,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d => toLower(d).includes(toLower(searchKey))),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <Dialog.Title
        title="Select Country"
        titleStyle={{
          fontFamily: PRIMARY_SEMIBOLD,
          color: THEME_COLOR,
        }}
      />
      <CustomInput
        onChangeText={txt => setSearchKey(txt)}
        value={searchKey}
        placeholder="Search Country"
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_SECONDARY,
        }}
      />
      <RenderEmptyData myData={filteredList} textColor={THEME_COLOR} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={THEME_COLOR} />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainerStyle}
          keyboardShouldPersistTaps="handled"
          renderItem={({item}) => (
            <TouchableOpacity
              onPress={() => {
                setValue(item);
                setSelectedValue(item);
                setSearchKey('');
                toggle();
              }}>
              <ListItem
                containerStyle={styles.listItemContainerSyle}
                onPress={() => {
                  setValue('country', item);
                  setSelectedValue(item);
                  setSearchKey('');
                  toggle();
                }}>
                <ListItem.Content>
                  <ListItem.Title style={styles.titleStyle}>
                    {`${item}`}
                  </ListItem.Title>
                </ListItem.Content>
              </ListItem>
            </TouchableOpacity>
          )}
        />
      )}
    </Dialog>
  );
};
export const GroupSelectDialog = ({
  visible,
  toggle,
  data,
  setValue,
  setSelectedValue,
  loading,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d => toLower(d?.TITLE).includes(toLower(searchKey))),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <Dialog.Title
        title="Select Group"
        titleStyle={{
          fontFamily: PRIMARY_SEMIBOLD,
          color: THEME_COLOR,
        }}
      />
      <CustomInput
        onChangeText={txt => setSearchKey(txt)}
        value={searchKey}
        placeholder="Search Group"
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_SECONDARY,
        }}
      />
      <RenderEmptyData myData={filteredList} textColor={THEME_COLOR} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={THEME_COLOR} />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainerStyle}
          keyboardShouldPersistTaps="handled"
          renderItem={({item}) => (
            <TouchableOpacity
              onPress={() => {
                setValue(item);
                setSelectedValue(item);
                setSearchKey('');
                toggle();
              }}>
              <ListItem
                containerStyle={styles.listItemContainerSyle}
                onPress={() => {
                  setValue('group', item);
                  setSelectedValue(item);
                  setSearchKey('');
                  toggle();
                }}>
                <ListItem.Content>
                  <ListItem.Title style={styles.titleStyle}>
                    {`${item?.TITLE}`}
                  </ListItem.Title>
                </ListItem.Content>
              </ListItem>
            </TouchableOpacity>
          )}
        />
      )}
    </Dialog>
  );
};
export const ItemSelectDialog = ({
  visible,
  toggle,
  data,
  setValue,
  setSelectedValue,
  loading,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d => toLower(d.TITLE).includes(toLower(searchKey))),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <Dialog.Title
        title="Select Item"
        titleStyle={{
          fontFamily: PRIMARY_SEMIBOLD,
          color: THEME_COLOR,
        }}
      />
      <CustomInput
        onChangeText={txt => setSearchKey(txt)}
        value={searchKey}
        placeholder="Search Item"
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_SECONDARY,
        }}
      />
      <RenderEmptyData myData={filteredList} textColor={THEME_COLOR} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={THEME_COLOR} />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainerStyle}
          keyboardShouldPersistTaps="handled"
          renderItem={({item}) => (
            <TouchableOpacity
              onPress={() => {
                setValue(item);
                setSelectedValue(item);
                setSearchKey('');
                toggle();
              }}>
              <ListItem
                containerStyle={styles.listItemContainerSyle}
                onPress={() => {
                  setValue('addItem', item);
                  setSelectedValue(item);
                  setSearchKey('');
                  toggle();
                }}>
                <ListItem.Content>
                  <ListItem.Title style={styles.titleStyle}>
                    {`${item?.TITLE}`}
                  </ListItem.Title>
                </ListItem.Content>
              </ListItem>
            </TouchableOpacity>
          )}
        />
      )}
    </Dialog>
  );
};
export const ShowAsSelectDialog = ({
  visible,
  toggle,
  data,
  setValue,
  setSelectedValue,
  loading,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d => toLower(d).includes(toLower(searchKey))),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <Dialog.Title
        title="Select"
        titleStyle={{
          fontFamily: PRIMARY_SEMIBOLD,
          color: THEME_COLOR,
        }}
      />
      <CustomInput
        onChangeText={txt => setSearchKey(txt)}
        value={searchKey}
        placeholder="Search"
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_SECONDARY,
        }}
      />
      <RenderEmptyData myData={filteredList} textColor={THEME_COLOR} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={THEME_COLOR} />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainerStyle}
          keyboardShouldPersistTaps="handled"
          renderItem={({item}) => (
            <TouchableOpacity
              onPress={() => {
                setValue(item);
                setSelectedValue(item);
                setSearchKey('');
                toggle();
              }}>
              <ListItem
                containerStyle={styles.listItemContainerSyle}
                onPress={() => {
                  setValue('showAs', item);
                  setSelectedValue(item);
                  setSearchKey('');
                  toggle();
                }}>
                <ListItem.Content>
                  <ListItem.Title style={styles.titleStyle}>
                    {`${item}`}
                  </ListItem.Title>
                </ListItem.Content>
              </ListItem>
            </TouchableOpacity>
          )}
        />
      )}
    </Dialog>
  );
};
export const TaxTypeSelectDialog = ({
  visible,
  toggle,
  data,
  setValue,
  setSelectedValue,
  loading,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d => toLower(d).includes(toLower(searchKey))),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <Dialog.Title
        title="Select type"
        titleStyle={{
          fontFamily: PRIMARY_SEMIBOLD,
          color: THEME_COLOR,
        }}
      />
      <CustomInput
        onChangeText={txt => setSearchKey(txt)}
        value={searchKey}
        placeholder="Search type"
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_SECONDARY,
        }}
      />
      <RenderEmptyData myData={filteredList} textColor={THEME_COLOR} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={THEME_COLOR} />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainerStyle}
          keyboardShouldPersistTaps="handled"
          renderItem={({item}) => (
            <TouchableOpacity
              onPress={() => {
                setValue(item);
                setSelectedValue(item);
                setSearchKey('');
                toggle();
              }}>
              <ListItem
                containerStyle={styles.listItemContainerSyle}
                onPress={() => {
                  setValue('taxType', item);
                  setSelectedValue(item);
                  setSearchKey('');
                  toggle();
                }}>
                <ListItem.Content>
                  <ListItem.Title style={styles.titleStyle}>
                    {`${item}`}
                  </ListItem.Title>
                </ListItem.Content>
              </ListItem>
            </TouchableOpacity>
          )}
        />
      )}
    </Dialog>
  );
};
export const TaxSelectDialog = ({
  visible,
  toggle,
  data,
  setValue,
  setSelectedValue,
  loading,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d => toLower(d).includes(toLower(searchKey))),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <Dialog.Title
        title="Select Tax %"
        titleStyle={{
          fontFamily: PRIMARY_SEMIBOLD,
          color: THEME_COLOR,
        }}
      />
      <CustomInput
        onChangeText={txt => setSearchKey(txt)}
        value={searchKey}
        placeholder="Search tax"
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_SECONDARY,
        }}
      />
      <RenderEmptyData myData={filteredList} textColor={THEME_COLOR} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={THEME_COLOR} />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainerStyle}
          keyboardShouldPersistTaps="handled"
          renderItem={({item}) => (
            <TouchableOpacity
              onPress={() => {
                setValue(item);
                setSelectedValue(item);
                setSearchKey('');
                toggle();
              }}>
              <ListItem
                containerStyle={styles.listItemContainerSyle}
                onPress={() => {
                  setValue('tax', item);
                  setSelectedValue(item);
                  setSearchKey('');
                  toggle();
                }}>
                <ListItem.Content>
                  <ListItem.Title style={styles.titleStyle}>
                    {`${item}`}
                  </ListItem.Title>
                </ListItem.Content>
              </ListItem>
            </TouchableOpacity>
          )}
        />
      )}
    </Dialog>
  );
};
export const PaymentModeSelectDialog = ({
  visible,
  toggle,
  data,
  setValue,
  setSelectedValue,
  loading,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d => toLower(d?.TITLE).includes(toLower(searchKey))),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <Dialog.Title
        title="Select Payment Mode"
        titleStyle={{
          fontFamily: PRIMARY_SEMIBOLD,
          color: THEME_COLOR,
        }}
      />
      <CustomInput
        onChangeText={txt => setSearchKey(txt)}
        value={searchKey}
        placeholder="Search payment mode"
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_SECONDARY,
        }}
      />
      <RenderEmptyData myData={filteredList} textColor={THEME_COLOR} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={THEME_COLOR} />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainerStyle}
          keyboardShouldPersistTaps="handled"
          renderItem={({item}) => (
            <TouchableOpacity
              onPress={() => {
                setValue(item);
                setSelectedValue(item);
                setSearchKey('');
                toggle();
              }}>
              <ListItem
                containerStyle={styles.listItemContainerSyle}
                onPress={() => {
                  setValue('paymentMode', item);
                  setSelectedValue(item);
                  setSearchKey('');
                  toggle();
                }}>
                <ListItem.Content>
                  <ListItem.Title style={styles.titleStyle}>
                    {`${item?.TITLE}`}
                  </ListItem.Title>
                </ListItem.Content>
              </ListItem>
            </TouchableOpacity>
          )}
        />
      )}
    </Dialog>
  );
};
export const CustomerGroupSelectDialog = ({
  visible,
  toggle,
  data,
  setValue,
  setSelectedValue,
  loading,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d => toLower(d).includes(toLower(searchKey))),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <Dialog.Title
        title="Select Customer Group"
        titleStyle={{
          fontFamily: PRIMARY_SEMIBOLD,
          color: THEME_COLOR,
        }}
      />
      <CustomInput
        onChangeText={txt => setSearchKey(txt)}
        value={searchKey}
        placeholder="Search Customer Group"
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_SECONDARY,
        }}
      />
      <RenderEmptyData myData={filteredList} textColor={THEME_COLOR} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={THEME_COLOR} />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainerStyle}
          keyboardShouldPersistTaps="handled"
          renderItem={({item}) => (
            <TouchableOpacity
              onPress={() => {
                setValue(item);
                setSelectedValue(item);
                setSearchKey('');
                toggle();
              }}>
              <ListItem
                containerStyle={styles.listItemContainerSyle}
                onPress={() => {
                  setValue('cusGrp', item);
                  setSelectedValue(item);
                  setSearchKey('');
                  toggle();
                }}>
                <ListItem.Content>
                  <ListItem.Title style={styles.titleStyle}>
                    {`${item?.NAME}`}
                  </ListItem.Title>
                </ListItem.Content>
              </ListItem>
            </TouchableOpacity>
          )}
        />
      )}
    </Dialog>
  );
};
export const MultiSelectDialog = ({
  visible,
  toggle,
  data,
  setValue,
  setSelectedValue,
  loading,
  selectedValue,
  title,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d => toLower(d.NAME).includes(toLower(searchKey))),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <View style={appStyles.rowSpread}>
        <Dialog.Title title={`Select ${title}`} titleStyle={appStyles.title} />
        <Icon name="check" onPress={() => toggle()} />
      </View>
      <CustomInput
        onChangeText={setSearchKey}
        value={searchKey}
        placeholder={`Search ${title}`}
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_SECONDARY,
        }}
      />

      {loading ? (
        <View style={{flex: 1}}>
          <ActivityIndicator />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          keyExtractor={data => data.ID}
          contentContainerStyle={{paddingBottom: 16}}
          renderItem={({item}) => {
            const isSelected = filter(
              selectedValue,
              value => value.ID === item.ID,
            );
            return (
              <ListItem
                containerStyle={{
                  ...appStyles.shadow,
                  backgroundColor: WHITE,
                  margin: 8,
                  padding: 8,
                  borderRadius: 4,
                }}
                onPress={() => {
                  if (isSelected.length > 0) {
                    setValue(filter(selectedValue, s => s.ID !== item.ID));
                    setSelectedValue(
                      filter(selectedValue, s => s.ID !== item.ID),
                    );
                  } else {
                    setValue([...selectedValue, item]);
                    setSelectedValue([...selectedValue, item]);
                  }
                }}>
                <ListItem.Content>
                  <ListItem.Title style={appStyles.subTitle}>
                    {item?.NAME}
                  </ListItem.Title>
                </ListItem.Content>
                {isSelected.length === 0 ? null : (
                  <ListItem.Chevron name="check" color={PRIMARY} size={20} />
                )}
              </ListItem>
            );
          }}
        />
      )}
    </Dialog>
  );
};
export const MultiItemSelectDialog = ({
  visible,
  toggle,
  data,
  setValue,
  setSelectedValue,
  loading,
  selectedValue,
  title,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d => toLower(d.TITLE).includes(toLower(searchKey))),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <View style={appStyles.rowSpread}>
        <Dialog.Title title={`Select ${title}`} titleStyle={appStyles.title} />
        <Icon name="check" onPress={() => toggle()} />
      </View>
      <CustomInput
        onChangeText={setSearchKey}
        value={searchKey}
        placeholder={`Search ${title}`}
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_SECONDARY,
        }}
      />

      {loading ? (
        <View style={{flex: 1}}>
          <ActivityIndicator />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          keyExtractor={data => data.ID}
          contentContainerStyle={{paddingBottom: 16}}
          renderItem={({item}) => {
            const isSelected = filter(
              selectedValue,
              value => value.ID === item.ID,
            );
            return (
              <ListItem
                containerStyle={{
                  ...appStyles.shadow,
                  backgroundColor: WHITE,
                  margin: 8,
                  padding: 8,
                  borderRadius: 4,
                }}
                onPress={() => {
                  if (isSelected.length > 0) {
                    setValue(filter(selectedValue, s => s.ID !== item.ID));
                    setSelectedValue(
                      filter(selectedValue, s => s.ID !== item.ID),
                    );
                  } else {
                    setValue([...selectedValue, item]);
                    setSelectedValue([...selectedValue, item]);
                  }
                }}>
                <ListItem.Content>
                  <ListItem.Title style={appStyles.subTitle}>
                    {item?.TITLE}
                  </ListItem.Title>
                </ListItem.Content>
                {isSelected.length === 0 ? null : (
                  <ListItem.Chevron name="check" color={PRIMARY} size={20} />
                )}
              </ListItem>
            );
          }}
        />
      )}
    </Dialog>
  );
};
export const SingleSelectDialog = ({
  visible,
  toggle,
  data,
  setValue,
  loading,
  title,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d => toLower(d).includes(toLower(searchKey))),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <Dialog.Title
        title={`Select ${title}`}
        titleStyle={{
          fontFamily: PRIMARY_SEMIBOLD,
          color: THEME_COLOR,
        }}
      />
      <CustomInput
        onChangeText={txt => setSearchKey(txt)}
        value={searchKey}
        placeholder={`Search ${title}`}
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_SECONDARY,
        }}
      />
      <RenderEmptyData myData={filteredList} textColor={THEME_COLOR} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={THEME_COLOR} />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainerStyle}
          keyboardShouldPersistTaps="handled"
          renderItem={({item}) => (
            <TouchableOpacity
              onPress={() => {
                setValue(item);
                // setSelectedValue(item);
                setSearchKey('');
                toggle();
              }}>
              <ListItem
                containerStyle={styles.listItemContainerSyle}
                onPress={() => {
                  setValue(item);
                  // setSelectedValue(item);
                  setSearchKey('');
                  toggle();
                }}>
                <ListItem.Content>
                  <ListItem.Title style={styles.titleStyle}>
                    {`${item}`}
                  </ListItem.Title>
                </ListItem.Content>
              </ListItem>
            </TouchableOpacity>
          )}
        />
      )}
    </Dialog>
  );
};
export const MultiSelectDialog2 = ({
  visible,
  toggle,
  data,
  setValue,
  setSelectedValue,
  loading,
  selectedValue,
  title,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d => toLower(d).includes(toLower(searchKey))),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <View style={appStyles.rowSpread}>
        <Dialog.Title title={`Select ${title}`} titleStyle={appStyles.title} />
        <Icon name="check" onPress={() => toggle()} />
      </View>
      <CustomInput
        onChangeText={setSearchKey}
        value={searchKey}
        placeholder={`Search ${title}`}
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_SECONDARY,
        }}
      />

      {loading ? (
        <View style={{flex: 1}}>
          <ActivityIndicator />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          keyExtractor={data => data}
          contentContainerStyle={{paddingBottom: 16}}
          renderItem={({item}) => {
            const isSelected = filter(selectedValue, value => value === item);
            return (
              <ListItem
                containerStyle={{
                  ...appStyles.shadow,
                  backgroundColor: WHITE,
                  margin: 8,
                  padding: 8,
                  borderRadius: 4,
                }}
                onPress={() => {
                  if (isSelected.length > 0) {
                    setValue(filter(selectedValue, s => s !== item));
                    setSelectedValue(filter(selectedValue, s => s !== item));
                  } else {
                    setValue([...selectedValue, item]);
                    setSelectedValue([...selectedValue, item]);
                  }
                }}>
                <ListItem.Content>
                  <ListItem.Title style={appStyles.subTitle}>
                    {item}
                  </ListItem.Title>
                </ListItem.Content>
                {isSelected.length === 0 ? null : (
                  <ListItem.Chevron name="check" color={PRIMARY} size={20} />
                )}
              </ListItem>
            );
          }}
        />
      )}
    </Dialog>
  );
};
export const TitleSelectDialog = ({
  visible,
  toggle,
  data,
  setValue,
  loading,
  title,
  onConfirm,
}) => {
  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <Dialog.Title
        title={`Select ${title}`}
        titleStyle={{
          fontFamily: PRIMARY_SEMIBOLD,
          color: THEME_COLOR,
        }}
      />

      <RenderEmptyData myData={data} textColor={THEME_COLOR} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={THEME_COLOR} />
        </View>
      ) : (
        <FlatList
          data={data}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainerStyle}
          keyboardShouldPersistTaps="handled"
          renderItem={({item}) => (
            <TouchableOpacity
              style={{marginVertical: 6}}
              onPress={() => {
                setValue(item);
                toggle();
                onConfirm(item);
              }}>
              <ListItem
                containerStyle={styles.listItemContainerSyle}
                onPress={() => {
                  setValue(item);
                  toggle();
                  onConfirm(item);
                }}>
                <ListItem.Content>
                  <ListItem.Title style={styles.titleStyle}>
                    {`${item?.label}`}
                  </ListItem.Title>
                </ListItem.Content>
              </ListItem>
            </TouchableOpacity>
          )}
        />
      )}
    </Dialog>
  );
};
export const SingleSelectDialog2 = ({
  visible,
  toggle,
  data,
  setValue,
  loading,
  title,
  name_title,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d => toLower(d[name_title]).includes(toLower(searchKey))),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <Dialog.Title
        title={`Select ${title}`}
        titleStyle={{
          fontFamily: PRIMARY_SEMIBOLD,
          color: THEME_COLOR,
        }}
      />
      <CustomInput
        onChangeText={txt => setSearchKey(txt)}
        value={searchKey}
        placeholder={`Search ${title}`}
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_COLOR_SECONDARY,
        }}
      />
      <RenderEmptyData myData={filteredList} textColor={THEME_COLOR} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={THEME_COLOR} />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainerStyle}
          keyboardShouldPersistTaps="handled"
          renderItem={({item}) => (
            <TouchableOpacity
              onPress={() => {
                setValue(item);
                setSearchKey('');
                toggle();
              }}>
              <ListItem
                containerStyle={styles.listItemContainerSyle}
                onPress={() => {
                  setValue(item);
                  setSearchKey('');
                  toggle();
                }}>
                <ListItem.Content>
                  <ListItem.Title style={styles.titleStyle}>
                    {`${item[name_title]}`}
                  </ListItem.Title>
                </ListItem.Content>
              </ListItem>
            </TouchableOpacity>
          )}
        />
      )}
    </Dialog>
  );
};
export const SelectMeetingTypeDialog = ({
  visible,
  toggle,
  data,
  setSelectedValue,
  loading,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d => toLower(d).includes(toLower(searchKey))),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <Dialog.Title
        title="Select Meeting Type"
        titleStyle={{
          fontFamily: PRIMARY_SEMIBOLD,
          color: THEME_COLOR,
        }}
      />
      <CustomInput
        onChangeText={txt => setSearchKey(txt)}
        value={searchKey}
        placeholder="Search Meeting Type"
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_COLOR_SECONDARY,
        }}
      />
      <RenderEmptyData myData={filteredList} textColor={THEME_COLOR} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={THEME_COLOR} />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainerStyle}
          keyboardShouldPersistTaps="handled"
          renderItem={({item}) => (
            <TouchableOpacity
              onPress={() => {
                setSelectedValue(item);
                setSearchKey('');
                toggle();
              }}>
              <ListItem
                containerStyle={styles.listItemContainerSyle}
                onPress={() => {
                  setSelectedValue(item);
                  setSearchKey('');
                  toggle();
                }}>
                <ListItem.Content>
                  <ListItem.Title style={styles.titleStyle}>
                    {`${item}`}
                  </ListItem.Title>
                </ListItem.Content>
              </ListItem>
            </TouchableOpacity>
          )}
        />
      )}
    </Dialog>
  );
};
export const StaffSelectDialogMeetings = ({
  visible,
  toggle,
  data,
  setSelectedValue,
  loading,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d => toLower(d.NAME).includes(toLower(searchKey))),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <Dialog.Title
        title="Select Staff"
        titleStyle={{
          fontFamily: PRIMARY_SEMIBOLD,
          color: THEME_COLOR,
        }}
      />
      <CustomInput
        onChangeText={txt => setSearchKey(txt)}
        value={searchKey}
        placeholder="Search Staff"
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_COLOR_SECONDARY,
        }}
      />
      <RenderEmptyData myData={filteredList} textColor={THEME_COLOR} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={THEME_COLOR} />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainerStyle}
          keyboardShouldPersistTaps="handled"
          renderItem={({item}) => (
            <TouchableOpacity
              onPress={() => {
                setSelectedValue(item);
                setSearchKey('');
                toggle();
              }}>
              <ListItem
                containerStyle={styles.listItemContainerSyle}
                onPress={() => {
                  setSelectedValue(item);
                  setSearchKey('');
                  toggle();
                }}>
                <ListItem.Content>
                  <ListItem.Title style={styles.titleStyle}>
                    {`${item?.NAME}`}
                  </ListItem.Title>
                </ListItem.Content>
              </ListItem>
            </TouchableOpacity>
          )}
        />
      )}
    </Dialog>
  );
};
export const MultiStaffSelectDialog = ({
  visible,
  toggle,
  data,
  setSelectedValue,
  loading,
  selectedValue,
  title,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d =>
          toLower(d?.employer_name).includes(toLower(searchKey)),
        ),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <View style={appStyles.rowSpread}>
        <Dialog.Title title={`Select ${title}`} titleStyle={appStyles.title} />
        <Icon name="check" onPress={toggle} />
      </View>
      <CustomInput
        onChangeText={setSearchKey}
        value={searchKey}
        placeholder={`Search ${title}`}
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_COLOR_SECONDARY,
        }}
      />

      {loading ? (
        <View style={{flex: 1}}>
          <ActivityIndicator />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          keyExtractor={item => item?.employer_id}
          contentContainerStyle={{paddingBottom: 16}}
          renderItem={({item}) => {
            const isSelected = selectedValue.some(
              value => value?.employer_id === item?.employer_id,
            );
            return (
              <ListItem
                containerStyle={{
                  ...appStyles.shadow,
                  backgroundColor: WHITE,
                  margin: 8,
                  padding: 8,
                  borderRadius: 4,
                }}
                onPress={() => {
                  if (isSelected) {
                    setSelectedValue(
                      selectedValue.filter(
                        s => s?.employer_id !== item?.employer_id,
                      ),
                    );
                  } else {
                    setSelectedValue([...selectedValue, item]);
                  }
                }}>
                <ListItem.Content>
                  <ListItem.Title style={appStyles.subTitle}>
                    {item?.employer_name}
                  </ListItem.Title>
                </ListItem.Content>
                {isSelected ? (
                  <ListItem.Chevron name="check" color={PRIMARY} size={20} />
                ) : null}
              </ListItem>
            );
          }}
        />
      )}
    </Dialog>
  );
};
export const StaffShowDialog = ({
  visible,
  toggle,
  data,
  // setSelectedValue,
  loading,
  isMeeting,
}) => {
  const [searchKey, setSearchKey] = useState('');
  const [filteredList, setFilteredList] = useState(data);

  useEffect(() => {
    if (searchKey) {
      setFilteredList(
        data?.filter(d => toLower(d).includes(toLower(searchKey))),
      );
    } else {
      setFilteredList(data);
    }
  }, [searchKey, data]);

  return (
    <Dialog
      isVisible={visible}
      onBackdropPress={toggle}
      overlayStyle={styles.overlayStyle}>
      <Dialog.Title
        title={isMeeting ? 'Selected Staffs' : 'Select Staff'}
        titleStyle={{
          fontFamily: PRIMARY_SEMIBOLD,
          color: THEME_COLOR,
        }}
      />
      <CustomInput
        onChangeText={txt => setSearchKey(txt)}
        value={searchKey}
        placeholder="Search Staff"
        leftIcon={{
          type: 'ionicon',
          name: 'search-outline',
          size: 18,
          color: TEXT_COLOR_SECONDARY,
        }}
      />
      <RenderEmptyData myData={filteredList} textColor={THEME_COLOR} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={THEME_COLOR} />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainerStyle}
          keyboardShouldPersistTaps="handled"
          renderItem={({item}) => (
            <TouchableOpacity disabled>
              <ListItem containerStyle={styles.listItemContainerSyle}>
                <ListItem.Content>
                  <ListItem.Title style={styles.titleStyle}>
                    {`${item}`}
                  </ListItem.Title>
                </ListItem.Content>
              </ListItem>
            </TouchableOpacity>
          )}
        />
      )}
    </Dialog>
  );
};
const styles = StyleSheet.create({
  overlayStyle: {
    flex: 1,
    width: '90%',
    marginVertical: 50,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
  },
  contentContainerStyle: {
    paddingBottom: 10,
  },
  listItemContainerSyle: {
    marginHorizontal: 15,
    marginTop: 5,
    borderRadius: 10,
    backgroundColor: WHITE,
  },
  titleStyle: {
    fontFamily: PRIMARY_MEDIUM,
    color: THEME_COLOR,
    fontSize: 14,
    textAlign: 'right',
  },
});
