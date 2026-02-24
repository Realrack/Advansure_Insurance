import {launchCamera} from 'react-native-image-picker';

export const pickImageOptions = {
  title: 'Select Image',
  cameraType: 'front',
  cancelButtonTitle: 'Cancel',
  takePhotoButtonTitle: 'Take Photo',
  // chooseFromLibraryButtonTitle: 'Choose from Library',
  mediaType: 'photo',
  quality: 1,
  maxWidth: 800,
  maxHeight: 800,
};

export const openImagePicker = (setImage, setParams) => {
  const handleImagePickerResponse = response => {
    if (response.didCancel) {
    } else if (response.error) {
    } else {
      setImage(response.assets[0].uri);
      setParams(response.assets[0]);
    }
  };
  launchCamera(pickImageOptions, handleImagePickerResponse);
};
