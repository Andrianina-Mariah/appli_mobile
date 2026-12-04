import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

export type PhotoSource = 'camera' | 'gallery';

export const cameraService = {
  async takePhoto(source: PhotoSource): Promise<Blob | null> {
    const permission = await Camera.checkPermissions();
    if (permission.camera !== 'granted' && source === 'camera') {
      const requested = await Camera.requestPermissions({ permissions: ['camera'] });
      if (requested.camera !== 'granted') throw new Error('CAMERA_PERMISSION_DENIED');
    }
    if (permission.photos !== 'granted' && source === 'gallery') {
      const requested = await Camera.requestPermissions({ permissions: ['photos'] });
      if (requested.photos !== 'granted') throw new Error('GALLERY_PERMISSION_DENIED');
    }

    const photo = await Camera.getPhoto({
      quality: 70,
      width: 1024,
      resultType: CameraResultType.Uri,
      source: source === 'camera' ? CameraSource.Camera : CameraSource.Photos,
    });
    if (!photo.webPath) return null;
    const response = await fetch(photo.webPath);
    return response.blob();
  },
};
