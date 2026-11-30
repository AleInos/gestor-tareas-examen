import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect } from 'react';
import { Alert, FlatList, Image, StyleSheet, Text, View } from 'react-native';
import CustomButton from '../components/CustomButton';
import { useTaskStore } from '../store/useTaskStore';
export default function HomeScreen({ navigation }) {
  const tasks = useTaskStore((state) => state.tasks);
  const loadTasks = useTaskStore((state) => state.loadTasks);
  const deleteTask = useTaskStore((state) => state.deleteTask);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleDelete = (id) => {
    Alert.alert('Eliminar tarea', '¿Seguro que deseas eliminar esta tarea?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => deleteTask(id) },
    ]);
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem('userToken');
    navigation.replace('Login');
  };

  const renderTask = ({ item }) => (
    <View style={styles.taskCard}>
      <Text style={styles.taskTitle}>{item.title}</Text>
      {item.scheduledTime ? (
  <Text style={styles.metaText}>⏰ Hora: {item.scheduledTime} hs</Text>
) : null}

      {item.imageUri && (
        <View style={styles.photoBox}>
          <Image source={{ uri: item.imageUri }} style={styles.taskImage} />
          {item.photoMessage ? (
            <Text style={styles.photoMessage}>💬 {item.photoMessage}</Text>
          ) : null}
        </View>
      )}

      {item.location ? (
        <Text style={styles.metaText}>📍 Ubicación: {item.location}</Text>
      ) : null}

      {item.contact ? (
        <Text style={styles.metaText}>👤 Responsable: {item.contact}</Text>
      ) : null}

      {item.calendarEventId ? (
        <Text style={styles.calendarText}>📅 Agendado en el calendario</Text>
      ) : null}

      <View style={styles.deleteBtn}>
        <CustomButton title="Eliminar" onPress={() => handleDelete(item.id)} />
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mis Tareas</Text>
        <CustomButton title="Cerrar Sesión" onPress={handleLogout} />
      </View>

      <CustomButton
        title="+ Nueva Tarea"
        onPress={() => navigation.navigate('CreateTask')}
      />

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderTask}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No hay tareas pendientes.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  title: { fontSize: 24, fontWeight: 'bold' },
  list: { paddingTop: 15, paddingBottom: 30 },
  taskCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  taskTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  photoBox: { marginBottom: 10 },
  taskImage: { width: '100%', height: 160, borderRadius: 6 },
  photoMessage: { marginTop: 6, fontStyle: 'italic', color: '#444', fontSize: 14 },
  metaText: { fontSize: 14, color: '#333', marginBottom: 4 },
  calendarText: { fontSize: 13, color: '#2e7d32', fontWeight: '600', marginTop: 2 },
  deleteBtn: { marginTop: 10 },
  emptyText: { textAlign: 'center', marginTop: 30, color: '#888', fontSize: 16 },
});