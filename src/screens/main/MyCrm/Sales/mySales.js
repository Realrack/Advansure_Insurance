import React from 'react';
import BaseView from '../../../../components/baseView';
import BackButton from '../../../../components/backButton';
import {PRIMARY_SALES, THEME_COLOR} from '../../../../theme';

const MySalesScreen = () => {
  return (
    <BaseView>
      <BackButton
        titleColor={THEME_COLOR}
        iconColor={THEME_COLOR}
        title={'Sales'}
      />
    </BaseView>
  );
};

export default MySalesScreen;
