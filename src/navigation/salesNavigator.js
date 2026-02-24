import React from 'react';
import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';
import ProposalScreen from '../screens/main/MyCrm/Sales/proposals';
import {ROUTES} from './routes';
import InvoicesScreen from '../screens/main/MyCrm/Sales/invoices';
import ItemsScreen from '../screens/main/MyCrm/Sales/itemsScreen';
import PaymentsScreen from '../screens/main/MyCrm/Sales/payments';
import GroupItemsScreen from '../screens/main/MyCrm/Sales/groupItems';
import {
  PRIMARY_SEMIBOLD,
  SECONDARY,
  TERTIARY,
  TEXT_COLOR_SECONDARY,
  THEME_COLOR,
} from '../theme';

const Tab = createMaterialTopTabNavigator();

export const SalesNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarScrollEnabled: true,
        tabBarIndicatorStyle: {
          backgroundColor: THEME_COLOR,
          height: 4,
        },
        swipeEnabled: false,

        tabBarPressColor: TERTIARY,
        tabBarLabelStyle: {
          fontSize: 14,
          fontFamily: PRIMARY_SEMIBOLD,
        },
        tabBarActiveTintColor: THEME_COLOR,
        tabBarInactiveTintColor: TEXT_COLOR_SECONDARY,
        tabBarStyle: {
          backgroundColor: SECONDARY,
        },
      }}>
      <Tab.Screen
        name={ROUTES.PROPOSAL_SCREEN}
        component={ProposalScreen}
        options={{tabBarLabel: 'Proposal'}}
      />
      <Tab.Screen
        name={ROUTES.INVOICES_SCREEN}
        component={InvoicesScreen}
        options={{tabBarLabel: 'Invoices'}}
      />
      <Tab.Screen
        name={ROUTES.PAYMENTS_SCREEN}
        component={PaymentsScreen}
        options={{tabBarLabel: 'Payments'}}
      />
      <Tab.Screen
        name={ROUTES.ITEMS_SCREEN}
        component={ItemsScreen}
        options={{tabBarLabel: 'Items'}}
      />

      <Tab.Screen
        name={ROUTES.GROUP_ITEMS_SCREEN}
        component={GroupItemsScreen}
        options={{tabBarLabel: 'Group Items'}}
      />
    </Tab.Navigator>
  );
};
