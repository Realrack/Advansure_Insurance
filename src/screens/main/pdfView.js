import React, {useState} from 'react';
import BaseView from '../../components/baseView';
import BackButton from '../../components/backButton';
import {WINDOW_HEIGHT, WINDOW_WIDTH} from '../../theme';
import {Linking, StyleSheet, View} from 'react-native';
import Pdf from 'react-native-pdf';
import Loader from '../../components/loader';
import {showErrorToast} from '../../utils/ToastManager';
import {useRoute} from '@react-navigation/native';

const PdfScreen = () => {
  const route = useRoute();
  const {pdfURL} = route.params;
  const {from} = route.params;

  const source = {
    uri: pdfURL,
    cache: false,
  };
  const [loading, setLoading] = useState(true);
  return (
    <BaseView>
      <BackButton
        title={
          from === 'INVOICE'
            ? 'Invoice Pdf'
            : from === 'PROPOSAL'
            ? 'Proposal Pdf'
            : from === 'REPORT'
            ? 'Report Pdf'
            : 'Salary Slip'
        }
      />
      <Loader loading={loading} />

      <View style={styles.container}>
        <Pdf
          source={source}
          trustAllCerts={false}
          onLoadComplete={(numberOfPages, filePath) => {
            setLoading(false);
          }}
          onError={error => {
            setLoading(false);
            showErrorToast('Network error!');
          }}
          onPressLink={uri => {
            Linking.openURL(uri);
          }}
          style={styles.pdf}
        />
      </View>
    </BaseView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  pdf: {
    flex: 1,
    width: WINDOW_WIDTH / 1.1,
    height: WINDOW_HEIGHT,
  },
});

export default PdfScreen;
