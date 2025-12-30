import { Text, View, StyleSheet, Pressable } from "react-native";
import { useState } from "react";
import * as TaskManager from 'expo-task-manager';
import * as Location from 'expo-location';

const LOCATION_TASK = 'background-location-task';

TaskManager.defineTask(LOCATION_TASK, ({ data, error }) => {
  if (error) {
    console.error(error);
    return;
  }

  if (data) {
    const { locations } = data;
    console.log("Task triggered", locations);
  }
});

export default function Index() {
  const [isTracking, setIsTracking] = useState(false);
  const [errormsg, setErrormsg] = useState("");

  const startTracking = async () => {
    // Pārbaudam foreground atļaujas
    const fg = await Location.requestForegroundPermissionsAsync();
    if (fg.status !== 'granted') {
      setErrormsg("Foreground permission denied");
      return;
    }

    // Pārbaudam background atļaujas
    const bg = await Location.requestBackgroundPermissionsAsync();
    if (bg.status !== 'granted') {
      setErrormsg("Background permission denied");
      return;
    }

    // start tracking
    await Location.startLocationUpdatesAsync(LOCATION_TASK, {
      accuracy: Location.Accuracy.High,
      timeInterval: 10000, // ms
      distanceInterval: 0, // meters
      foregroundService: { // notification info
        notificationTitle: "Tracking location",
        notificationBody: "Location is being tracked",
      },
    });

    setIsTracking(true);
  };

  // stop tracking
  const stopTracking = async () => {
    await Location.stopLocationUpdatesAsync(LOCATION_TASK);
    setIsTracking(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.errorText}>{errormsg}</Text>

      <Pressable style={styles.button} onPress={isTracking ? stopTracking : startTracking}>
          <Text style={styles.buttonText}>{isTracking ? "STOP" : "START"}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  button: {
    backgroundColor: "blue",
    padding: 10,
    borderRadius: 5,
  },
  buttonText: {
    fontSize: 18,
    color: "white",
  },
  errorText: {
    color: "red",
    marginBottom: 10,
  },
});