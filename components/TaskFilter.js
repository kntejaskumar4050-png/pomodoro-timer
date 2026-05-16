import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DashboardCard from './DashboardCard';
import { spacing, radius } from '../theme';

/**
 * Task filter component with search input and status filter buttons.
 * Allows filtering tasks by search query and completion status.
 */
export default function TaskFilter({ colors, onSearchChange, onFilterChange, currentFilter }) {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchChange = (text) => {
    setSearchQuery(text);
    onSearchChange(text);
  };

  const filters = [
    { value: 'all', label: 'All', icon: 'list-outline' },
    { value: 'pending', label: 'Pending', icon: 'time-outline' },
    { value: 'completed', label: 'Completed', icon: 'checkmark-circle-outline' },
  ];

  return (
    <View style={styles.container}>
      <DashboardCard colors={colors} style={styles.searchCard}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={colors.textSecondary} style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search tasks..."
            placeholderTextColor={colors.textSecondary}
            value={searchQuery}
            onChangeText={handleSearchChange}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => handleSearchChange('')}>
              <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      </DashboardCard>

      <View style={styles.filterContainer}>
        {filters.map((filter) => (
          <TouchableOpacity
            key={filter.value}
            style={[
              styles.filterButton,
              {
                backgroundColor:
                  currentFilter === filter.value ? colors.accent : colors.surfaceElevated,
                borderColor: colors.border,
              },
            ]}
            onPress={() => onFilterChange(filter.value)}
          >
            <Ionicons
              name={filter.icon}
              size={16}
              color={currentFilter === filter.value ? '#FFFFFF' : colors.textSecondary}
              style={styles.filterIcon}
            />
            <Text
              style={[
                styles.filterText,
                {
                  color: currentFilter === filter.value ? '#FFFFFF' : colors.text,
                },
              ]}
            >
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  searchCard: {
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: spacing.sm,
  },
  filterContainer: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  filterButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    gap: 6,
  },
  filterIcon: {
    fontSize: 16,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
