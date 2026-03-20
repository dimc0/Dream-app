import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import DreamForm from "@/components/DreamForm";

export default function DreamList() {
  const [dreams, setDreams] = useState([]);
  // Rêve en cours d'édition et son index dans le tableau
  const [editingDream, setEditingDream] = useState(null);
  const [editingIndex, setEditingIndex] = useState(null);
  // Filtres actifs (null = aucun filtre)
  const [filtreHashtag, setFiltreHashtag] = useState(null);
  const [filtrePersonne, setFiltrePersonne] = useState(null);

  // Charge les rêves depuis AsyncStorage
  const fetchData = async () => {
    try {
      const data = await AsyncStorage.getItem("dreamFormDataArray");
      setDreams(data ? JSON.parse(data) : []);
    } catch (error) {
      console.error("Erreur lors de la récupération des données:", error);
    }
  };

  // Chargement initial
  useEffect(() => { fetchData(); }, []);

  // Rechargement à chaque fois que l'écran est affiché
  useFocusEffect(
    useCallback(() => {
      fetchData();
      return () => {};
    }, [])
  );

  // Supprime un rêve par son index et met à jour AsyncStorage
  const deleteDream = async (index) => {
    const updatedDreams = dreams.filter((_, i) => i !== index);
    setDreams(updatedDreams);
    await AsyncStorage.setItem("dreamFormDataArray", JSON.stringify(updatedDreams));
  };

  // Ouvre le formulaire d'édition pour un rêve existant
  const editDream = (index) => {
    setEditingDream(dreams[index]);
    setEditingIndex(index);
  };

  // Ferme le formulaire d'édition et recharge la liste
  const closeEdit = () => {
    setEditingDream(null);
    setEditingIndex(null);
    fetchData();
  };

  // Collecte tous les hashtags uniques de tous les rêves
  const tousLesHashtags = [];
  for (const dream of dreams) {
    for (const h of dream.hashtags) {
      if (h.label && !tousLesHashtags.includes(h.label)) {
        tousLesHashtags.push(h.label);
      }
    }
  }

  // Collecte toutes les personnes uniques de tous les rêves
  const toutesLesPersonnes = [];
  for (const dream of dreams) {
    for (const p of dream.persons) {
      if (p.label && !toutesLesPersonnes.includes(p.label)) {
        toutesLesPersonnes.push(p.label);
      }
    }
  }

  // Applique les filtres hashtag et/ou personne sur la liste des rêves
  const dreamsFiltres = dreams.filter((dream) => {
    if (filtreHashtag !== null) {
      const aLeHashtag = dream.hashtags.some((h) => h.label === filtreHashtag);
      if (!aLeHashtag) return false;
    }
    if (filtrePersonne !== null) {
      const aLaPersonne = dream.persons.some((p) => p.label === filtrePersonne);
      if (!aLaPersonne) return false;
    }
    return true;
  });

  return (
    <>
      {/* Modal d'édition, visible uniquement quand un rêve est sélectionné */}
      <Modal visible={editingDream !== null}>
        <ScrollView>
          <DreamForm initialDream={editingDream} editIndex={editingIndex} onClose={closeEdit} />
        </ScrollView>
      </Modal>

      <ScrollView style={styles.container}>
        <Text>Liste des Rêves</Text>

        {/* Filtre par hashtag, affiché uniquement s'il y en a */}
        {tousLesHashtags.length > 0 && (
          <View style={styles.filterBlock}>
            <Text>Filtrer par hashtag :</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.row}>
                <Pressable
                  onPress={() => setFiltreHashtag(null)}
                  style={[styles.filterBtn, filtreHashtag === null && styles.filterBtnActif]}
                >
                  <Text style={filtreHashtag === null && styles.filterBtnTextActif}>Tous</Text>
                </Pressable>
                {tousLesHashtags.map((tag) => (
                  <Pressable
                    key={tag}
                    onPress={() => setFiltreHashtag(tag)}
                    style={[styles.filterBtn, filtreHashtag === tag && styles.filterBtnActif]}
                  >
                    <Text style={filtreHashtag === tag && styles.filterBtnTextActif}>#{tag}</Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
          </View>
        )}

        {/* Filtre par personne, affiché uniquement s'il y en a */}
        {toutesLesPersonnes.length > 0 && (
          <View style={styles.filterBlock}>
            <Text>Filtrer par personne :</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.row}>
                <Pressable
                  onPress={() => setFiltrePersonne(null)}
                  style={[styles.filterBtn, filtrePersonne === null && styles.filterBtnActif]}
                >
                  <Text style={filtrePersonne === null && styles.filterBtnTextActif}>Tous</Text>
                </Pressable>
                {toutesLesPersonnes.map((personne) => (
                  <Pressable
                    key={personne}
                    onPress={() => setFiltrePersonne(personne)}
                    style={[styles.filterBtn, filtrePersonne === personne && styles.filterBtnActif]}
                  >
                    <Text style={filtrePersonne === personne && styles.filterBtnTextActif}>{personne}</Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
          </View>
        )}

        {dreamsFiltres.length === 0 && <Text>Aucun rêve trouvé.</Text>}

        {/* Carte de chaque rêve filtré */}
        {dreamsFiltres.map((dream, index) => (
          <View key={index} style={styles.dreamCard}>
            <View style={styles.row}>
              <Text>{dream.dreamName}</Text>
              <Pressable onPress={() => deleteDream(dreams.indexOf(dream))}>
                <Text>🗑️</Text>
              </Pressable>
              <Pressable onPress={() => editDream(dreams.indexOf(dream))}>
                <Text>✏️</Text>
              </Pressable>
            </View>

            <Text>Type : {dream.dreamType}</Text>
            <Text>Date : {dream.dreamdate ? dream.dreamdate : "Date non renseignée"}</Text>
            <Text>Lieu : {dream.dreamPlace}</Text>
            <Text>Lucide : {dream.isLucidDream ? "Oui" : "Non"}</Text>
            <Text>Clarté : {dream.clarity}/5</Text>
            <Text>Qualité du sommeil : {dream.sleepquality}/5</Text>
            <Text>État avant : {dream.statebeforedream}</Text>
            <Text>État après : {dream.stateafterdream}</Text>

            {/* Hashtags du rêve */}
            <View style={styles.row}>
              {dream.hashtags.filter((h) => h.label).map((h, i) => (
                <Text key={i}>#{h.label}</Text>
              ))}
            </View>

            {dream.persons.length > 0 && (
              <Text>Personnes : {dream.persons.map((p) => p.label).join(", ")}</Text>
            )}

            {dream.dreamDescription ? (
              <Text>{dream.dreamDescription}</Text>
            ) : null}
          </View>
        ))}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  button: {
    marginTop: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  filterBlock: {
    marginVertical: 8,
    padding: 10,
    borderRadius: 8,
  },
  filterBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  filterBtnActif: {
    backgroundColor: '#333',
    borderColor: '#333',
  },
  filterBtnTextActif: {
    color: '#fff',
  },
  dreamCard: {
    marginVertical: 8,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
  },
});