import React, { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  View, Text, TextInput, TouchableOpacity,
  ScrollView, StyleSheet
} from 'react-native';

type Task = {
  id: string;
  title: string;
  course: string;
  due: string;
  completed: boolean;
};

export default function HomeScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [course, setCourse] = useState('');
  const [due, setDue] = useState('');
  const [filter, setFilter] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('tasks')
      .then(data => {
        if (data) setTasks(JSON.parse(data));
      })
      .catch(console.error)
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded) {
      AsyncStorage.setItem('tasks', JSON.stringify(tasks))
        .catch(console.error);
    }
  }, [tasks, loaded]);

  function addTask() {
    if (!title.trim() || !course.trim() || !due.trim()) {
      setMessage('Please fill in all fields.');
      return;
    }

    if (editing) {
      setTasks(tasks.map(t =>
        t.id === editing ? { ...t, title, course, due } : t
      ));
      setEditing(null);
    } else {
      setTasks([...tasks, {
        id: Date.now().toString(),
        title, course, due, completed: false
      }]);
    }

    setTitle('');
    setCourse('');
    setDue('');
    setMessage('');
  }

  function completeTask(id: string) {
    setTasks(tasks.map(t =>
      t.id === id ? { ...t, completed: !t.completed } : t
    ));
  }

  function deleteTask(id: string) {
    setTasks(tasks.filter(t => t.id !== id));
  }

  function editTask(task: Task) {
    setTitle(task.title);
    setCourse(task.course);
    setDue(task.due);
    setEditing(task.id);
  }

  return (
    <ScrollView style={styles.container}
      contentContainerStyle={{ padding: 20, paddingBottom: 60 }}
      keyboardShouldPersistTaps="handled">

      <Text style={styles.heading}>Student Task Tracker</Text>
      <Text style={styles.subtitle}>Stay organized. Stay ahead.</Text>

      <Text style={styles.summary}>
        Total: {tasks.length} | Completed: {
          tasks.filter(t => t.completed).length
        }
      </Text>

      <TextInput style={styles.input}
        placeholder="Assignment title"
        value={title} onChangeText={setTitle} />

      <TextInput style={styles.input}
        placeholder="Course name"
        value={course} onChangeText={setCourse} />

      <TextInput style={styles.input}
        placeholder="Due date (MM/DD/YYYY)"
        value={due} onChangeText={setDue} />

      <TouchableOpacity style={styles.button} onPress={addTask}>
        <Text style={styles.buttonText}>
          {editing ? 'Save Changes' : 'Add Assignment'}
        </Text>
      </TouchableOpacity>

      <Text style={{ color: 'red' }}>{message}</Text>

      <TextInput style={styles.input}
        placeholder="Filter by course"
        value={filter} onChangeText={setFilter} />

      <Text style={styles.section}>My Assignments</Text>

      {tasks.length === 0 && <Text>No assignments yet.</Text>}

      {tasks.filter(t =>
        t.course.toLowerCase().includes(filter.toLowerCase())
      ).map(task => (
        <View key={task.id} style={styles.card}>
          <Text style={styles.taskTitle}>{task.title}</Text>
          <Text>Course: {task.course}</Text>
          <Text>Due: {task.due}</Text>
          <Text>Status: {task.completed ? 'Completed' : 'Pending'}</Text>

          <View style={styles.row}>
            <TouchableOpacity style={styles.action}
              onPress={() => completeTask(task.id)}>
              <Text style={styles.buttonText}>
                {task.completed ? 'Undo' : 'Complete'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.action}
              onPress={() => editTask(task)}>
              <Text style={styles.buttonText}>Edit</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.action,
              { backgroundColor: '#B91C1C' }]}
              onPress={() => deleteTask(task.id)}>
              <Text style={styles.buttonText}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9'
  },
  heading: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#172554',
    marginTop: 45
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 20
  },
  summary: {
    fontWeight: 'bold',
    marginBottom: 15
  },
  input: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    padding: 13,
    marginBottom: 12
  },
  button: {
    backgroundColor: '#1D4ED8',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center'
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold'
  },
  section: {
    fontSize: 22,
    fontWeight: 'bold',
    marginVertical: 12
  },
  card: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 12
  },
  taskTitle: {
    fontSize: 19,
    fontWeight: 'bold'
  },
  row: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 8
  },
  action: {
    backgroundColor: '#1D4ED8',
    padding: 10,
    borderRadius: 6
  }
});
