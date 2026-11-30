import { Picker } from '@react-native-picker/picker';
import * as Calendar from 'expo-calendar/legacy';
import * as Contacts from 'expo-contacts/legacy';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import CustomButton from '../components/CustomButton';
import { useTaskStore } from '../store/useTaskStore';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const HORAS = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
const MINUTOS = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'));

export default function CreateTaskScreen({ navigation }) {
  const [title, setTitle] = useState('');
  const [imageUri, setImageUri] = useState(null);
  const [photoMessage, setPhotoMessage] = useState('');
  const [locationText, setLocationText] = useState(null);
  const [selectedContact, setSelectedContact] = useState(null);

  const [selectedTime, setSelectedTime] = useState(null);
  const [tempHour, setTempHour] = useState('12');
  const [tempMinute, setTempMinute] = useState('00');

  const [contactsList, setContactsList] = useState([]);
  const [contactsModalVisible, setContactsModalVisible] = useState(false);
  const [timeModalVisible, setTimeModalVisible] = useState(false);

  const addTask = useTaskStore((state) => state.addTask);

  useEffect(() => {
    async function solicitarPermisosNotificaciones() {
      const { status } = await Notifications.getPermissionsAsync();
      if (status !== 'granted') {
        await Notifications.requestPermissionsAsync();
      }
    }
    solicitarPermisosNotificaciones();
  }, []);

  const abrirSelectorHora = () => {
    const ahora = new Date();
    if (selectedTime) {
      const [h, m] = selectedTime.split(':');
      setTempHour(h);
      setTempMinute(m);
    } else {
      setTempHour(ahora.getHours().toString().padStart(2, '0'));
      setTempMinute(ahora.getMinutes().toString().padStart(2, '0'));
    }
    setTimeModalVisible(true);
  };

  const confirmarHora = () => {
    setSelectedTime(`${tempHour}:${tempMinute}`);
    setTimeModalVisible(false);
  };

  const obtenerFechaProgramada = (horaStr) => {
    const fecha = new Date();
    if (!horaStr) {
      fecha.setMinutes(fecha.getMinutes() + 5);
      return fecha;
    }

    const [horas, minutos] = horaStr.split(':').map(Number);
    fecha.setHours(horas, minutos, 0, 0);

    if (fecha <= new Date()) {
      fecha.setDate(fecha.getDate() + 1);
    }
    return fecha;
  };

  // 1. CÁMARA
  const tomarFoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      return Alert.alert('Permiso denegado', 'Se requiere acceso a la cámara para tomar una foto.');
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.7,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  // 2. GALERÍA
  const elegirDeGaleria = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      return Alert.alert('Permiso denegado', 'Se requiere acceso a la galería para elegir una imagen.');
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.7,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  // 3. UBICACIÓN (GPS)
  const obtenerUbicacion = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      return Alert.alert('Permiso denegado', 'Se requiere acceso a la ubicación para asociar un lugar.');
    }

    try {
      const loc = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = loc.coords;

      const address = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (address.length > 0) {
        const place = address[0];
        const texto = `${place.street || ''} ${place.name || ''}, ${place.city || place.region || ''}`.trim();
        setLocationText(texto || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
      } else {
        setLocationText(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo obtener la ubicación actual.');
    }
  };

  // 4. CONTACTOS
  const abrirContactos = async () => {
    const { status } = await Contacts.requestPermissionsAsync();
    if (status !== 'granted') {
      return Alert.alert('Permiso denegado', 'Se requiere acceso a los contactos para asignar un responsable.');
    }

    const { data } = await Contacts.getContactsAsync({
      fields: [Contacts.Fields.Name, Contacts.Fields.PhoneNumbers],
    });

    if (data.length > 0) {
      setContactsList(data.slice(0, 30));
      setContactsModalVisible(true);
    } else {
      Alert.alert('Sin contactos', 'No se encontraron contactos en el dispositivo.');
    }
  };

  // 5. CALENDARIO
  const crearEventoCalendario = async (taskTitle, startDate) => {
    const { status } = await Calendar.requestCalendarPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso denegado', 'No se pudo agendar en el calendario por falta de permisos.');
      return null;
    }

    try {
      const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
      const defaultCalendar =
        calendars.find((cal) => cal.allowsModifications) || calendars[0];

      if (!defaultCalendar) return null;

      const endDate = new Date(startDate.getTime() + 30 * 60000);

      const eventId = await Calendar.createEventAsync(defaultCalendar.id, {
        title: `Tarea: ${taskTitle}`,
        startDate,
        endDate,
        notes: photoMessage || 'Recordatorio desde Gestor de Tareas',
        location: locationText || undefined,
      });

      return eventId;
    } catch (error) {
      console.error('Error calendario:', error);
      return null;
    }
  };

  // GUARDAR TAREA, CALENDARIO Y NOTIFICACIÓN
  const saveTask = async () => {
    if (!title.trim()) {
      return Alert.alert('Error', 'Ingresa un título para la tarea');
    }

    const scheduledDate = obtenerFechaProgramada(selectedTime);
    const calendarEventId = await crearEventoCalendario(title.trim(), scheduledDate);

    const newTask = {
      id: Date.now(),
      title: title.trim(),
      imageUri,
      photoMessage: photoMessage.trim(),
      location: locationText,
      contact: selectedContact,
      scheduledTime: selectedTime,
      calendarEventId,
    };

    await addTask(newTask);

    const triggerConfig = selectedTime
      ? { type: 'date', date: scheduledDate }
      : { type: 'timeInterval', seconds: 5 };

    await Notifications.scheduleNotificationAsync({
      content: {
        title: `¡Recordatorio: ${newTask.title}!`,
        body: newTask.photoMessage
          ? newTask.photoMessage
          : 'Tienes una tarea pendiente.',
        ...(imageUri && Platform.OS === 'ios' && { attachments: [{ url: imageUri }] }),
      },
      trigger: triggerConfig,
    });

    Alert.alert(
      'Éxito',
      selectedTime
        ? `Tarea guardada y programada para las ${selectedTime} hs`
        : 'Tarea guardada y agendada'
    );
    navigation.goBack();
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Nueva Tarea</Text>

      <TextInput
        style={styles.input}
        placeholder="Título de la tarea (Ej: Comprar pan)"
        value={title}
        onChangeText={setTitle}
      />

      <CustomButton title="Seleccionar Hora" onPress={abrirSelectorHora} />
      {selectedTime && (
        <Text style={styles.infoText}>Hora asignada: {selectedTime} hs</Text>
      )}

      <View style={styles.spacer} />
      <CustomButton title="Tomar Foto" onPress={tomarFoto} />
      <View style={styles.spacer} />
      <CustomButton title="Elegir de Galería" onPress={elegirDeGaleria} />

      {imageUri && (
        <View style={styles.previewContainer}>
          <Image source={{ uri: imageUri }} style={styles.previewImage} />
          <TextInput
            style={styles.input}
            placeholder="Mensaje adjunto a la foto..."
            value={photoMessage}
            onChangeText={setPhotoMessage}
          />
        </View>
      )}

      <View style={styles.spacer} />
      <CustomButton title="Adjuntar Ubicación Actual" onPress={obtenerUbicacion} />
      {locationText && <Text style={styles.infoText}>Ubicación: {locationText}</Text>}

      <View style={styles.spacer} />
      <CustomButton title="Asignar Contacto" onPress={abrirContactos} />
      {selectedContact && <Text style={styles.infoText}>Responsable: {selectedContact}</Text>}

      <View style={styles.saveContainer}>
        <CustomButton title="Guardar Tarea y Recordatorio" onPress={saveTask} />
      </View>

      {}
      <Modal visible={timeModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.wheelSheet}>
            <Text style={styles.sheetTitle}>Configurar Alarma</Text>

            <View style={styles.wheelsRow}>
              <View style={styles.wheelBox}>
                <Text style={styles.wheelLabel}>Horas</Text>
                <Picker
                  selectedValue={tempHour}
                  onValueChange={(itemValue) => setTempHour(itemValue)}
                  style={styles.picker}
                  itemStyle={styles.pickerItem}
                >
                  {HORAS.map((h) => (
                    <Picker.Item key={h} label={h} value={h} />
                  ))}
                </Picker>
              </View>

              <Text style={styles.colon}>:</Text>

              <View style={styles.wheelBox}>
                <Text style={styles.wheelLabel}>Minutos</Text>
                <Picker
                  selectedValue={tempMinute}
                  onValueChange={(itemValue) => setTempMinute(itemValue)}
                  style={styles.picker}
                  itemStyle={styles.pickerItem}
                >
                  {MINUTOS.map((m) => (
                    <Picker.Item key={m} label={m} value={m} />
                  ))}
                </Picker>
              </View>
            </View>

            <CustomButton title="Confirmar Hora" onPress={confirmarHora} />
            <View style={styles.spacer} />
            <CustomButton title="Cancelar" onPress={() => setTimeModalVisible(false)} />
          </View>
        </View>
      </Modal>

      {/* Modal para elegir contacto */}
      <Modal visible={contactsModalVisible} animationType="slide">
        <View style={styles.modalContainer}>
          <Text style={styles.title}>Selecciona un Contacto</Text>
          <FlatList
            data={contactsList}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.listItem}
                onPress={() => {
                  setSelectedContact(item.name);
                  setContactsModalVisible(false);
                }}
              >
                <Text style={styles.listItemText}>{item.name}</Text>
              </TouchableOpacity>
            )}
          />
          <CustomButton title="Cerrar" onPress={() => setContactsModalVisible(false)} />
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 15, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 12, marginBottom: 15, borderRadius: 5, fontSize: 16, width: '100%' },
  spacer: { height: 10 },
  previewContainer: { marginTop: 15, alignItems: 'center', width: '100%' },
  previewImage: { width: '100%', height: 200, borderRadius: 8, marginBottom: 15 },
  infoText: { marginTop: 6, fontSize: 14, color: '#2e7d32', textAlign: 'center', fontWeight: '500' },
  saveContainer: { marginTop: 20 },

  // Estilos del selector tipo rueda de iPhone
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  wheelSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 35,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  wheelsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
  },
  wheelBox: {
    width: 120,
    alignItems: 'center',
  },
  wheelLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  picker: {
    width: 120,
    height: 180,
  },
  pickerItem: {
    fontSize: 24,
    color: '#000',
  },
  colon: {
    fontSize: 28,
    fontWeight: 'bold',
    marginHorizontal: 8,
    marginTop: 18,
  },

  modalContainer: { flex: 1, padding: 20, paddingTop: 50, backgroundColor: '#fff' },
  listItem: { padding: 15, borderBottomWidth: 1, borderBottomColor: '#eee' },
  listItemText: { fontSize: 16, textAlign: 'center' },
});