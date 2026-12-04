<template>
  <ion-page>
    <ion-header><ion-toolbar><ion-buttons slot="start"><ion-back-button default-href="/plants" /></ion-buttons><ion-title>Réglages</ion-title></ion-toolbar></ion-header>
    <ion-content class="ion-padding">
      <h2>Heure des rappels</h2>
      <ion-item><ion-datetime presentation="time" v-model="heure" /></ion-item>
      <ion-button expand="block" @click="save">Enregistrer</ion-button>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { toastController, IonPage, IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonItem, IonDatetime, IonButton } from '@ionic/vue';
import { settingsService } from '../services/settings.service';
import { replanifierTout } from '../services/notification.service';

const heure = ref('09:00');
function normaliser(value: string) {
  const match = value.match(/([01]\d|2[0-3]):([0-5]\d)/);
  return match ? `${match[1]}:${match[2]}` : '';
}

onMounted(async () => { heure.value = await settingsService.getHeureRappel(); });
async function save() {
  const value = normaliser(heure.value);
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    const toast = await toastController.create({ message: 'Choisissez une heure valide', duration: 2500, color: 'warning' });
    await toast.present();
    return;
  }

  try {
    await settingsService.setHeureRappel(value);
    await replanifierTout();
    const toast = await toastController.create({ message: `Rappels enregistrés à ${value}`, duration: 2500, color: 'success' });
    await toast.present();
  } catch {
    const toast = await toastController.create({ message: 'Impossible d’enregistrer l’heure', duration: 2500, color: 'danger' });
    await toast.present();
  }
}
</script>
