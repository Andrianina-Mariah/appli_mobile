import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

export type PhotoSource = 'camera' | 'gallery';

export const cameraService = {
  async takePhoto(source: PhotoSource): Promise<Blob | null> {
    let permission;
    if (source === 'camera') {
      permission = await Camera.requestPermissions({ permissions: ['camera'] });
      if (permission.camera !== 'granted') throw new Error('CAMERA_PERMISSION_DENIED');
    } else {
      permission = await Camera.checkPermissions();
      if (permission.photos !== 'granted' && permission.photos !== 'limited') {
        const requested = await Camera.requestPermissions({ permissions: ['photos'] });
        if (requested.photos !== 'granted' && requested.photos !== 'limited') {
          throw new Error('GALLERY_PERMISSION_DENIED');
        }
      }
    }

    const photo = await Camera.getPhoto({
      quality: 70,
      width: 1024,
      resultType: CameraResultType.Base64,
      source: source === 'camera' ? CameraSource.Camera : CameraSource.Photos,
    });
    if (!photo.base64String) return null;
    const binary = atob(photo.base64String);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index++) {
      bytes[index] = binary.charCodeAt(index);
    }
    return new Blob([bytes], { type: 'image/jpeg' });
  },
};
