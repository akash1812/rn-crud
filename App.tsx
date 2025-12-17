import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  SafeAreaView,
  Alert
} from 'react-native';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import 'react-native-url-polyfill/auto';

// Types
interface Todo {
  id: string;
  task: string;
  created_at: string;
}

// Initialize Supabase
const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL!,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
);

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState('');
  const [editId, setEditId] = useState<string | null>(null);

  useEffect(() => {
    loadTodos();
  }, []);

  async function loadTodos() {
    const { data, error } = await supabase
      .from('todos')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.log('Error:', error);
    } else {
      setTodos(data || []);
    }
  }

  async function saveTodo() {
    if (!input.trim()) return;

    if (editId) {
      const { error } = await supabase
        .from('todos')
        .update({ task: input })
        .eq('id', editId);
      
      if (error) {
        Alert.alert('Error', 'Could not update todo');
      } else {
        setEditId(null);
      }
    } else {
      const { error } = await supabase
        .from('todos')
        .insert({ task: input });
      
      if (error) {
        Alert.alert('Error', 'Could not create todo');
      }
    }

    setInput('');
    loadTodos();
  }

  async function deleteTodo(id: string) {
    const { error } = await supabase
      .from('todos')
      .delete()
      .eq('id', id);
    
    if (error) {
      Alert.alert('Error', 'Could not delete todo');
    } else {
      loadTodos();
    }
  }

  function startEdit(todo: Todo) {
    setInput(todo.task);
    setEditId(todo.id);
  }

  function cancelEdit() {
    setInput('');
    setEditId(null);
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>My Todos</Text>

        <TextInput
          style={styles.input}
          placeholder="What needs to be done?"
          value={input}
          onChangeText={setInput}
        />

        <View style={styles.buttons}>
          <TouchableOpacity 
            style={[styles.button, styles.saveButton]} 
            onPress={saveTodo}
          >
            <Text style={styles.buttonText}>
              {editId ? 'Update' : 'Add'}
            </Text>
          </TouchableOpacity>

          {editId && (
            <TouchableOpacity 
              style={[styles.button, styles.cancelButton]} 
              onPress={cancelEdit}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          )}
        </View>

        <FlatList
          data={todos}
          keyExtractor={(item) => item.id}
          style={styles.list}
          renderItem={({ item }) => (
            <View style={styles.todoItem}>
              <TouchableOpacity 
                style={styles.todoText} 
                onPress={() => startEdit(item)}
              >
                <Text style={styles.task}>{item.task}</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.deleteButton}
                onPress={() => deleteTodo(item.id)}
              >
                <Text style={styles.deleteText}>✕</Text>
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={
            <Text style={styles.empty}>No todos yet. Add one above!</Text>
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  input: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  buttons: {
    flexDirection: 'row',
    marginTop: 10,
    marginBottom: 20,
    gap: 10,
  },
  button: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  saveButton: {
    backgroundColor: '#007AFF',
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
  },
  list: {
    flex: 1,
  },
  todoItem: {
    flexDirection: 'row',
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  todoText: {
    flex: 1,
  },
  task: {
    fontSize: 16,
    color: '#333',
  },
  deleteButton: {
    padding: 5,
  },
  deleteText: {
    fontSize: 20,
    color: '#ff3b30',
  },
  empty: {
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
    color: '#999',
  },
});