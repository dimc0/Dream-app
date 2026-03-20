import { StyleSheet , ScrollView } from "react-native";

import EditScreenInfo from "@/components/EditScreenInfo";
import { Text, View } from "@/components/Themed";
import DreamForm from '@/components/DreamForm'

export default function TabOneScreen() {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Add dream from</Text>
      <DreamForm />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding:30,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
  },
  separator: {
    marginVertical: 30,
    height: 1,
    width: "80%",
  },
});
