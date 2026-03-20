import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useState } from "react";
import { StyleSheet, View, ScrollView } from "react-native";
import {
  Button,
  Checkbox,
  Divider,
  SegmentedButtons,
  TextInput,
  Text,
  Surface,
  Card,
  HelperText,
} from "react-native-paper";
import { DatePickerInput } from "react-native-paper-dates";
import Slider from "@react-native-community/slider";

export default function DreamForm({
  initialDream = null,
  editIndex = null,
  onClose = null,
}) {
  // Champs du formulaire, initialisés avec les valeurs existantes si édition
  const [dreamName, setDreamText] = useState(initialDream?.dreamName ?? "");
  const [isLucidDream, setIsLucidDream] = useState(
    initialDream?.isLucidDream ?? false,
  );
  const [dreamType, setDreamType] = useState(
    initialDream?.dreamType ?? "neutral",
  );
  const [hashtag1, setHashtag1] = useState(
    initialDream?.hashtags?.[0]?.label ?? "",
  );
  const [hashtag2, setHashtag2] = useState(
    initialDream?.hashtags?.[1]?.label ?? "",
  );
  const [hashtag3, setHashtag3] = useState(
    initialDream?.hashtags?.[2]?.label ?? "",
  );
  const [inputDate, setInputDate] = useState(
    initialDream?.dreamdate
      ? new Date(initialDream.dreamdate.split("/").reverse().join("-"))
      : undefined,
  );
  const [dreamPlace, setDreamPlace] = useState(
    initialDream?.dreamPlace ?? "Lieu inconnu",
  );
  const [clarity, setClarity] = useState(initialDream?.clarity ?? 3);
  const [sleepquality, setSleepQuality] = useState(
    initialDream?.sleepquality ?? 3,
  );
  const [dreamDescription, setDreamdescription] = useState(
    initialDream?.dreamDescription ?? "",
  );
  const [persons, setPersons] = useState(initialDream?.persons ?? []);
  const [statebeforedream, setstatebeforedream] = useState(
    initialDream?.statebeforedream ?? "normal",
  );
  const [stateafterdream, setstateafterdream] = useState(
    initialDream?.stateafterdream ?? "normal",
  );
  const [errors, setErrors] = useState({ dreamName: false, inputDate: false });

  // Ajoute une nouvelle personne vide à la liste
  const addPerson = () =>
    setPersons([
      ...persons,
      { id: `person-${Math.random().toString(36).substr(2, 9)}`, label: "" },
    ]);

  // Met à jour le nom d'une personne à un index donné
  const updatePerson = (index, value) => {
    const updated = [...persons];
    updated[index] = { ...updated[index], label: value };
    setPersons(updated);
  };

  // Cherche l'ID d'un hashtag  existant dans les rêves sauvegardés,
  // ou génère un nouvel ID s'il n'existe pas encore
  const findHashtagIdByLabel = async (hashtag) => {
    try {
      const existingDreams = await AsyncStorage.getItem("dreamFormDataArray");
      const dreamsData = existingDreams ? JSON.parse(existingDreams) : [];
      for (let dream of dreamsData)
        for (let key in dream.hashtags)
          if (dream.hashtags[key].label === hashtag)
            return dream.hashtags[key].id;
      return `hashtag-${Math.random().toString(36).substr(2, 9)}`;
    } catch (e) {
      return null;
    }
  };


  const findPersonIdByLabel = async (label) => {
    try {
      const existingDreams = await AsyncStorage.getItem("dreamFormDataArray");
      const dreamsData = existingDreams ? JSON.parse(existingDreams) : [];
      for (let dream of dreamsData)
        for (let person of dream.persons)
          if (person.label === label) return person.id;
      return `person-${Math.random().toString(36).substr(2, 9)}`;
    } catch (e) {
      return null;
    }
  };

  const handleDreamSubmission = async () => {
    // Validation : le nom du rêve est obligatoire
    const newErrors = { dreamName: !dreamName };
    setErrors(newErrors);
    if (newErrors.dreamName) return;

    try {
      const existingData = await AsyncStorage.getItem("dreamFormDataArray");
      const formDataArray = existingData ? JSON.parse(existingData) : [];

      // Promise.all est obligatoire ici car .map() avec async retourne un tableau de Promises non résolues.
      // Promise.all attend que toutes les Promises soient résolues en parallèle avant de continuer,
      const resolvedPersons = await Promise.all(
        persons
          .filter(p => p.label)
          .map(async ({ label }) => ({
            id: await findPersonIdByLabel(label),
            label,
          })),
      );

      // Construction de l'objet rêve à sauvegarder
      const dreamData = {
        dreamName,
        isLucidDream,
        hashtags: [
          { id: await findHashtagIdByLabel(hashtag1), label: hashtag1 },
          { id: await findHashtagIdByLabel(hashtag2), label: hashtag2 },
          { id: await findHashtagIdByLabel(hashtag3), label: hashtag3 },
        ],
        dreamType,
        dreamdate: inputDate ? inputDate.toLocaleDateString("fr-FR") : null,
        dreamPlace,
        clarity,
        sleepquality,
        dreamDescription,
        persons: resolvedPersons,
        stateafterdream,
        statebeforedream,
      };

      // Mise à jour ou ajout du rêve dans le tableau
      if (editIndex !== null) {
        formDataArray[editIndex] = dreamData;
      } else {
        formDataArray.push(dreamData);
      }

      await AsyncStorage.setItem(
        "dreamFormDataArray",
        JSON.stringify(formDataArray),
      );

      if (onClose) {
        onClose();
      } else {
        // Réinitialisation du formulaire après sauvegarde
        setDreamText("");
        setIsLucidDream(false);
        setHashtag1("");
        setHashtag2("");
        setHashtag3("");
        setInputDate(undefined);
        setDreamPlace("Lieu inconnu");
        setClarity(3);
        setSleepQuality(3);
        setDreamdescription("");
        setPersons([]);
        setstateafterdream("normal");
        setstatebeforedream("normal");
        setErrors({ dreamName: false, inputDate: false });
      }
    } catch (error) {
      console.error("Erreur lors de la sauvegarde:", error);
    }
  };

  const emotionButtons = [
    { value: "Triste", label: "Triste" },
    { value: "Heureux", label: "Heureux" },
    { value: "enerve", label: "Enervé" },
    { value: "normal", label: "Normal" },
  ];

  return (
    <ScrollView>
      <View>
        <Text variant="headlineMedium">Journal des rêves</Text>
      </View>

      {/* Identité */}
      <Card mode="elevated">
        <Card.Title title="Identité du rêve" />
        <Card.Content>
          <TextInput
            label="Nom du rêve *"
            value={dreamName}
            onChangeText={setDreamText}
            mode="outlined"
            error={errors.dreamName}
            style={styles.input}
          />
          <HelperText type="error" visible={errors.dreamName}>
            Le nom du rêve est requis
          </HelperText>

          <DatePickerInput
            locale="fr"
            label="Date du rêve "
            value={inputDate}
            onChange={(d) => setInputDate(d)}
            inputMode="start"
            style={styles.input}
            error={errors.inputDate}
          />

          <TextInput
            label="Lieu du rêve"
            value={dreamPlace}
            onChangeText={setDreamPlace}
            mode="outlined"
            style={styles.input}
          />

          <Surface elevation={1}>
            <View style={styles.row}>
              <Text variant="bodyLarge">Rêve lucide</Text>
              <Checkbox
                status={isLucidDream ? "checked" : "unchecked"}
                onPress={() => setIsLucidDream(!isLucidDream)}
              />
            </View>
          </Surface>
        </Card.Content>
      </Card>

      {/* Type & Hashtags */}
      <Card mode="elevated">
        <Card.Title title="Type & Etiquettes" />
        <Card.Content>
          <Text variant="labelMedium">Type de rêve</Text>
          <SegmentedButtons
            value={dreamType}
            onValueChange={setDreamType}
            buttons={[
              { value: "nightmare", label: "Cauchemar" },
              { value: "dream", label: "Rêve" },
              { value: "neutral", label: "Neutre" },
            ]}
          />

          <Text variant="labelMedium">Hashtags</Text>
          <TextInput
            label="Hashtag 1"
            value={hashtag1}
            onChangeText={setHashtag1}
            mode="outlined"
            style={styles.input}
          />
          <TextInput
            label="Hashtag 2"
            value={hashtag2}
            onChangeText={setHashtag2}
            mode="outlined"
            style={styles.input}
          />
          <TextInput
            label="Hashtag 3"
            value={hashtag3}
            onChangeText={setHashtag3}
            mode="outlined"
            style={styles.input}
          />
        </Card.Content>
      </Card>

      {/* Qualité */}
      <Card mode="elevated">
        <Card.Title title="Qualité & Clarté" />
        <Card.Content>
          <View style={styles.row}>
            <Text variant="bodyLarge">Clarté du rêve</Text>
            <Surface elevation={0}>
              <Text variant="labelLarge">{clarity} / 5</Text>
            </Surface>
          </View>
          <Slider
            minimumValue={1}
            maximumValue={5}
            step={1}
            value={clarity}
            onValueChange={setClarity}
            minimumTrackTintColor="#5B4FCF"
            maximumTrackTintColor="#D0CDEA"
            thumbTintColor="#5B4FCF"
          />

          <Divider />

          <View style={styles.row}>
            <Text variant="bodyLarge">Qualité du sommeil</Text>
            <Surface elevation={0}>
              <Text variant="labelLarge">{sleepquality} / 5</Text>
            </Surface>
          </View>
          <Slider
            minimumValue={1}
            maximumValue={5}
            step={1}
            value={sleepquality}
            onValueChange={setSleepQuality}
            minimumTrackTintColor="#3B82A0"
            maximumTrackTintColor="#D0CDEA"
            thumbTintColor="#3B82A0"
          />
        </Card.Content>
      </Card>

      {/* Etats émotionnels */}
      <Card mode="elevated">
        <Card.Title title="Etats émotionnels" />
        <Card.Content>
          <Text variant="labelMedium">Avant de dormir</Text>
          <SegmentedButtons
            value={statebeforedream}
            onValueChange={setstatebeforedream}
            buttons={emotionButtons}
          />

          <Text variant="labelMedium">Au réveil</Text>
          <SegmentedButtons
            value={stateafterdream}
            onValueChange={setstateafterdream}
            buttons={emotionButtons}
          />
        </Card.Content>
      </Card>

      {/* Description */}
      <Card mode="elevated">
        <Card.Title title="Description" />
        <Card.Content>
          <TextInput
            label="Décris ton rêve..."
            value={dreamDescription}
            onChangeText={setDreamdescription}
            mode="outlined"
            multiline
            numberOfLines={6}
            style={styles.input}
          />
        </Card.Content>
      </Card>

      {/* Personnes */}
      <Card>
        <Card.Title title="Personnes présentes" />
        <Card.Content>
          {persons.length === 0 && (
            <Text variant="bodySmall">Aucune personne ajoutée</Text>
          )}
          {persons.map((person, index) => (
            <View key={person.id}>
              <TextInput
                label={`Personne ${index + 1}`}
                value={person.label}
                onChangeText={(val) => updatePerson(index, val)}
                mode="outlined"
              />
            </View>
          ))}
          <Button mode="outlined" onPress={addPerson} style={styles.button}>
            Ajouter une personne
          </Button>
        </Card.Content>
      </Card>

      {/* Actions */}
      <View>
        {onClose && (
          <Button mode="outlined" onPress={onClose} style={styles.button}>
            Annuler
          </Button>
        )}
        <Button
          mode="contained"
          onPress={handleDreamSubmission}
          style={styles.button}
        >
          {editIndex !== null
            ? "Enregistrer les modifications"
            : "Enregistrer ce rêve"}
        </Button>
      </View>

      <Card>
        <Card.Content>
          <Button
            mode="text"
            onPress={async () => {
              await AsyncStorage.clear();
            }}
            textColor="#C0375A"
          >
            Supprimer tous les rêves
          </Button>
        </Card.Content>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  input: {
    marginBottom: 16,
  },
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  button: {
    marginTop: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  filterBlock: {
    marginVertical: 8,
    padding: 10,
  },
  filterLabel: {
    fontWeight: "bold",
    marginBottom: 6,
  },
  filterBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  filterBtnActif: {
    backgroundColor: "#333",
    borderColor: "#333",
  },
  filterBtnTextActif: {
    color: "#fff",
  },
  dreamCard: {
    marginVertical: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: "#ccc",
    gap: 4,
  },
});