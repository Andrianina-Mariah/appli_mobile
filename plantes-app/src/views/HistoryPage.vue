<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start"><ion-menu-button /></ion-buttons>
        <ion-title>Historique</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <ion-spinner v-if="loading" />
      <div v-else-if="evenements.length === 0" class="empty-state">
        <h2>Aucun arrosage enregistré</h2>
        <p>Cliquez sur J’ai arrosé dans une fiche pour ajouter un événement.</p>
      </div>
      <ion-list v-else lines="none">
        <ion-item v-for="evenement in evenements" :key="`${evenement.plantId}-${evenement.date}`">
          <ion-label>
            <h2>{{ evenement.nom }}</h2>
            <p>Arrosée le {{ evenement.date }}</p>
          </ion-label>
        </ion-item>
      </ion-list>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle, IonContent, IonSpinner, IonList, IonItem, IonLabel } from '@ionic/vue';
import { onMounted, ref } from 'vue';
import { useAuthStore } from '../stores/auth.store';
import { plantService } from '../services/plant.service';

interface Evenement {
  plantId: string;
  nom: string;
  date: string;
}

const loading = ref(true);
const evenements = ref<Evenement[]>([]);

async function chargerHistorique() {
  loading.value = true;
  const auth = useAuthStore();
  if (!auth.ready) await auth.init();

  if (!auth.user) {
    evenements.value = [];
    loading.value = false;
    return;
  }

  const uid = auth.user.uid;
  const plantesLocales = await plantService.getPlants(uid);
  afficherEvenements(plantesLocales);
  loading.value = false;

  try {
    const plantesDistantes = await plantService.refreshFromFirestore(uid);
    afficherEvenements(plantesDistantes);
  } catch (error: unknown) {
    console.warn('Historique Firestore indisponible', error);
  }
}

function afficherEvenements(plantes: Awaited<ReturnType<typeof plantService.getPlants>>) {
  evenements.value = plantes
    .flatMap((plant) => (plant.historiqueArrosage ?? []).map((date) => ({
      plantId: plant.id ?? '',
      nom: plant.nom,
      date,
    })))
    .sort((a, b) => b.date.localeCompare(a.date));
}

onMounted(chargerHistorique);
</script>

<style scoped>
.empty-state { text-align: center; padding: 64px 16px; color: #17251f; }
ion-item { margin: 8px 0; --background: #ffffff; border-radius: 14px; }
h2, p { color: #17251f; }
</style>
