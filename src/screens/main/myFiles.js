import React, {useState} from 'react';
import Text from '../../components/customText';
import BaseView from '../../components/baseView';
import BackButton from '../../components/backButton';
import {ScrollView, View} from 'react-native';
import {THEME_COLOR, WHITE, appStyles} from '../../theme';
import {useAppStore} from '../../store/useAppStore';
import {useQuery} from '@tanstack/react-query';
import {apis} from '../../service/api';
import {StyleSheet} from 'react-native';
import {TouchableOpacity} from 'react-native';
import {Icon} from '@rneui/themed';
import {showSuccessToast} from '../../utils/ToastManager';
import SendIntentAndroid from 'react-native-send-intent';
import {ICON_ORIGIN} from '../../constants';
import {IMGDOC, PDF} from '../../images';
import Loader from '../../components/loader';
import {RenderEmptyData} from '../../components/renderEmptyData';
import ReactNativeBlobUtil from 'react-native-blob-util';
import {requestStoragePermission} from '../../utils/downloadPermission';
import FastImage from 'react-native-fast-image';

const MyFilesScreen = () => {
  const vendorId = useAppStore(s => s.vendorId);
  const [myStatus, setMyStatus] = useState(false);
  const {data, isLoading} = useQuery({
    queryKey: ['MyFilesData'],
    queryFn: async () => {
      const res = await apis.getFiles({
        VENDOR_ID: vendorId,
      });
      return res?.data?.data;
    },
    enabled: !!vendorId,
  });
  const onDwnld = (filePath, mime) => {
    SendIntentAndroid.openFileChooser({
      fileUrl: `${filePath}`,
      type: mime,
      action: SendIntentAndroid.ACTION_VIEW,
    });
  };
  const downloadPDF = pdfData => {
    setMyStatus(true);
    let date = new Date();
    let pdfURL = `https://www.new.advansureinsurance.com/uploads/myfiles/${pdfData?.FILE_PATH}`;
    const {config, fs} = ReactNativeBlobUtil;
    let DownloadDir = fs.dirs.DownloadDir;
    const filePath =
      DownloadDir +
      Math.floor(date.getTime() + date.getSeconds() / 2) +
      pdfData?.FILE_TYPE;
    const mimeType =
      pdfData?.FILE_TYPE === '.pdf'
        ? 'application/pdf'
        : pdfData?.FILE_TYPE === '.jpg'
        ? 'image/jpeg'
        : `image/${pdfData?.FILE_TYPE?.slice(1)}`;

    let options = {
      fileCache: true,
      addAndroidDownloads: {
        useDownloadManager: true,
        title: pdfData?.TITLE,
        mime: mimeType,
        mediaScannable: true,
        overwrite: true,
        path: filePath,
        description: 'File Downloaded Successfully',
        notification: true,
      },
    };

    config(options)
      .fetch('GET', pdfURL)
      .then(async res => {
        await ReactNativeBlobUtil.MediaCollection.copyToMediaStore(
          {
            name: pdfData?.TITLE,
            parentFolder: 'TDI CRM Software',
            mimeType: mimeType,
          },
          pdfData?.FILE_TYPE === '.pdf' ? 'Download' : 'Image',

          res.path(),
        );
        onDwnld(res?.data, mimeType);
        showSuccessToast('File Downloaded Successfully');
        setMyStatus(false);
      });
    setMyStatus(false);
  };
  const checkPermission = async (myDate, pdfData) => {
    const hasPermissions = await requestStoragePermission();
    if (hasPermissions) {
      downloadPDF(myDate, pdfData);
    }
  };

  return (
    <BaseView>
      <BackButton title={'My Files'} />
      <Loader loading={isLoading || myStatus} />
      <ScrollView
        contentContainerStyle={appStyles.scrollStyle}
        showsVerticalScrollIndicator={false}>
        <RenderEmptyData
          myData={data}
          text={'No files found'}
          textColor={THEME_COLOR}
          style={{marginTop: -60}}
        />
        {data?.map(item => (
          <View key={item?.ID} style={styles.card}>
            <Text ta={'center'} style={appStyles.title}>
              {item?.TITLE}
            </Text>
            <View style={appStyles.rowSpread}>
              <FastImage
                source={item?.FILE_TYPE === '.pdf' ? PDF : IMGDOC}
                style={styles.imgSpecs}
                resizeMode={FastImage.resizeMode.contain}
              />
              <TouchableOpacity
                onPress={() => checkPermission(item)}
                style={{alignSelf: 'center', marginRight: 20}}>
                <Icon
                  name="download"
                  type={ICON_ORIGIN.FONT_AWESOME}
                  size={25}
                  color={THEME_COLOR}
                />
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
    </BaseView>
  );
};

const styles = StyleSheet.create({
  card: {
    ...appStyles.shadow,
    backgroundColor: WHITE,
    borderRadius: 10,
    padding: 8,
    marginBottom: 20,
  },
  imgSpecs: {
    width: 50,
    height: 50,
  },
  btnContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
  },
});

export default MyFilesScreen;
