/* eslint-disable react-native/no-inline-styles */
import React, {useState} from 'react';
import {View, StyleSheet, TouchableOpacity} from 'react-native';
import {ERROR_COLOR, SECONDARY, THEME_COLOR, WHITE, appStyles} from '../theme';
import {Badge, Icon, SearchBar as RNESearchBar} from '@rneui/themed';

const Searchbar = ({
  badgeValue,
  onClickFiter,
  value,
  onChangeText,
  Placeholder,
  isAlsoFilter,
  onEndEditing, // Add this prop
  ...rest
}) => {
  const [focused, setFocused] = useState(false);

  const handleEndEditing = () => {
    setFocused(false);
    if (onEndEditing) {
      onEndEditing(); // Ensure this is called
    }
  };

  return (
    <View
      style={[
        styles.searchBarContainer,
        focused && styles.focusedSearchBarContainer, // Use conditional styling
      ]}>
      <RNESearchBar
        {...rest}
        containerStyle={
          isAlsoFilter
            ? styles.filterBarContainerStyle
            : styles.searchBarContainerStyle
        }
        style={styles.searchBarStyle}
        inputContainerStyle={styles.searchBarInputContainerStyle}
        value={value}
        onChangeText={onChangeText}
        leftIconContainerStyle={styles.leftContainerStyle}
        placeholder={Placeholder}
        onFocus={() => setFocused(true)}
        onEndEditing={handleEndEditing} // Use the handler
        returnKeyType="search"
      />
      {isAlsoFilter && (
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.filterBtn}
          onPress={onClickFiter}>
          <Icon
            size={30}
            name="filter-circle-outline"
            color={SECONDARY}
            type="ionicon"
          />
          <Badge
            value={badgeValue}
            containerStyle={styles.badgeContainerStyle}
            badgeStyle={{backgroundColor: ERROR_COLOR}}
          />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  searchBarContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    margin: 16,
    borderRadius: 30,
    borderColor: 'transparent',
    borderWidth: 0,
  },
  focusedSearchBarContainer: {
    borderColor: THEME_COLOR,
    borderWidth: 1,
  },
  searchBarContainerStyle: {
    padding: 0,
    backgroundColor: WHITE,
    borderRadius: 30,
    borderColor: 'transparent',
    marginTop: 0,
    width: '100%',
  },
  filterBarContainerStyle: {
    padding: 0,
    backgroundColor: WHITE,
    borderTopLeftRadius: 30,
    borderBottomLeftRadius: 30,
    borderColor: 'transparent',
    marginTop: 0,
    width: '80%',
  },
  searchBarStyle: {
    borderRadius: 30,
    padding: 0,
    borderColor: WHITE,
    color: THEME_COLOR,
    fontSize: 15,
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
  badgeContainerStyle: {
    position: 'absolute',
    top: 4,
    alignSelf: 'center',
    right: '25%',
  },
});

export default Searchbar;
