import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

const STORAGE_KEY = 'tasks';

export const useTaskStore = create((set, get) => ({
  tasks: [],
  isLoading: false,

  loadTasks: async () => {
    set({ isLoading: true });
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      const parsedTasks = stored ? JSON.parse(stored) : [];
      set({ tasks: parsedTasks, isLoading: false });
    } catch (error) {
      console.error('Error al cargar tareas:', error);
      set({ isLoading: false });
    }
  },

  addTask: async (newTask) => {
    try {
      const updatedTasks = [...get().tasks, newTask];
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTasks));
      set({ tasks: updatedTasks });
    } catch (error) {
      console.error('Error al guardar la tarea:', error);
    }
  },

  updateTask: async (id, updatedFields) => {
    try {
      const updatedTasks = get().tasks.map((task) =>
        task.id === id ? { ...task, ...updatedFields } : task
      );
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTasks));
      set({ tasks: updatedTasks });
    } catch (error) {
      console.error('Error al actualizar la tarea:', error);
    }
  },

  deleteTask: async (id) => {
    try {
      const updatedTasks = get().tasks.filter((task) => task.id !== id);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTasks));
      set({ tasks: updatedTasks });
    } catch (error) {
      console.error('Error al eliminar la tarea:', error);
    }
  },
}));