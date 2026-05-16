import React, { useState } from 'react';
import { FlatList, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import ScreenContainer from '../components/ScreenContainer';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';
import TaskFilter from '../components/TaskFilter';
import { filterTasks } from '../utils/storage';
import { spacing, radius } from '../theme';
import { cardShadow } from '../theme/shadows';

/**
 * Tasks screen with task list, filter, and add/edit functionality.
 * Integrates with Pomodoro timer for active task tracking.
 */
export default function TasksScreen() {
  const { tasks, addTask, updateTask, deleteTask, completeTask, setActiveTask, stats, colors } = useApp();
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [formVisible, setFormVisible] = useState(false);
  const [editTask, setEditTask] = useState(null);

  const filteredTasks = filterTasks(tasks, filter, searchQuery);

  const handleAddTask = () => {
    setEditTask(null);
    setFormVisible(true);
  };

  const handleEditTask = (task) => {
    setEditTask(task);
    setFormVisible(true);
  };

  const handleFormSubmit = async (taskData) => {
    if (editTask) {
      await updateTask(editTask.id, taskData);
    } else {
      await addTask(taskData.title, taskData.description, taskData.priority);
    }
  };

  const handleDeleteTask = async (taskId) => {
    await deleteTask(taskId);
  };

  const handleToggleComplete = async (taskId) => {
    const task = tasks.find((t) => t.id === taskId);
    if (task) {
      await completeTask(taskId);
    }
  };

  const handleSetActiveTask = async (taskId) => {
    await setActiveTask(taskId);
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={[styles.emptyIcon, { backgroundColor: colors.accentMuted }]}>
        <Ionicons name="clipboard-outline" size={64} color={colors.accent} />
      </View>
      <Text style={[styles.emptyTitle, { color: colors.text }]}>No tasks yet</Text>
      <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
        {searchQuery || filter !== 'all'
          ? 'No tasks match your search or filter'
          : 'Create your first task to get started with focused work'}
      </Text>
      {!searchQuery && filter === 'all' && (
        <TouchableOpacity
          style={[styles.emptyButton, { backgroundColor: colors.accent }]}
          onPress={handleAddTask}
        >
          <Text style={styles.emptyButtonText}>Create Task</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderTaskItem = ({ item }) => (
    <TaskCard
      task={item}
      colors={colors}
      onPress={() => handleEditTask(item)}
      onLongPress={() => handleSetActiveTask(item.id)}
      onToggleComplete={() => handleToggleComplete(item.id)}
      onDelete={() => handleDeleteTask(item.id)}
      isActive={stats.activeTaskId === item.id}
    />
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={[styles.title, { color: colors.text }]}>Tasks</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        {filteredTasks.length} {filteredTasks.length === 1 ? 'task' : 'tasks'}
      </Text>
      <TaskFilter
        colors={colors}
        onSearchChange={setSearchQuery}
        onFilterChange={setFilter}
        currentFilter={filter}
      />
    </View>
  );

  return (
    <ScreenContainer>
      <FlatList
        data={filteredTasks}
        renderItem={renderTaskItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.accent }, cardShadow(colors.text)]}
        onPress={handleAddTask}
      >
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      <TaskForm
        visible={formVisible}
        onClose={() => setFormVisible(false)}
        onSubmit={handleFormSubmit}
        editTask={editTask}
        colors={colors}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 100,
  },
  header: {
    paddingTop: spacing.md,
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl * 2,
  },
  emptyIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  emptySubtitle: {
    fontSize: 16,
    textAlign: 'center',
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.lg,
    lineHeight: 24,
  },
  emptyButton: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  emptyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  fab: {
    position: 'absolute',
    bottom: spacing.xl,
    right: spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
