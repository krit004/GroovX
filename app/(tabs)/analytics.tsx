import React from 'react';
import { StyleSheet, ScrollView, View, TouchableOpacity, RefreshControl } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/Card';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useThemeColor } from '@/hooks/use-theme-color';
import { StorageService } from '@/services/StorageService';

export default function AnalyticsScreen() {
  const backgroundColor = useThemeColor({}, 'background');
  const [runs, setRuns] = React.useState<any[]>([]);
  const [timeRange, setTimeRange] = React.useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [kmView, setKmView] = React.useState<'weekly' | 'monthly'>('weekly');
  const [refreshing, setRefreshing] = React.useState(false);

  // Derived stats
  const totalDistance = runs.reduce((acc, run) => acc + run.distance, 0) / 1000; // km
  const totalCalories = runs.reduce((acc, run) => acc + run.calories, 0);

  // Fetch runs on focus
  React.useEffect(() => {
    loadRuns();
    const interval = setInterval(loadRuns, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadRuns = async () => {
    const storedRuns = await StorageService.getRuns();
    setRuns(storedRuns);
  };

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await loadRuns();
    setRefreshing(false);
  }, []);

  // Mock data for charts
  const weeklyKmData = [4.2, 6.8, 3.5, 8.2, 5.1, 9.5, 6.3];
  const monthlyKmData = [45, 52, 38, 67, 71, 89, 95, 62, 78, 85, 91, 73, 82, 68];
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const getActivityIcon = (type: string) => {
    const icons: { [key: string]: string } = {
      'Upbeat Run': 'H',
      'Cardio Workout': 'C',
      'Keeping Pace': 'K',
    };
    return icons[type] || 'R';
  };

  const getActivityColor = (type: string) => {
    const colors: { [key: string]: string } = {
      'Upbeat Run': '#FF6B9D',
      'Cardio Workout': '#8B5CF6',
      'Keeping Pace': '#FF6B9D',
    };
    return colors[type] || '#8B5CF6';
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor }]}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor="#8B5CF6"
          colors={['#8B5CF6']}
        />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <ThemedText type="title" style={styles.title}>Stats</ThemedText>
        <TouchableOpacity style={styles.dropdownButton}>
          <ThemedText style={styles.dropdownText}>
            {timeRange.charAt(0).toUpperCase() + timeRange.slice(1)} ▼
          </ThemedText>
        </TouchableOpacity>
      </View>

      {/* Stats Cards Row */}
      <View style={styles.statsRow}>
        {/* Kilometres Card */}
        <Card style={styles.statCard}>
          <View style={styles.statHeader}>
            <IconSymbol name="figure.run" size={20} color="#8B5CF6" />
            <ThemedText style={styles.statLabel}>Kilometres</ThemedText>
          </View>

          <ThemedText type="title" style={styles.statMainValue}>
            {totalDistance > 0 ? totalDistance.toFixed(1) : '5.2'}
          </ThemedText>
          <ThemedText style={styles.statUnit}>km</ThemedText>

          <ThemedText style={styles.statSubtext}>
            Daily Goal: 10 km
          </ThemedText>

          <View style={styles.progressCircle}>
            <ThemedText style={styles.progressText}>52%</ThemedText>
          </View>
        </Card>

        {/* Calories Card */}
        <Card style={styles.statCard}>
          <View style={styles.statHeader}>
            <IconSymbol name="flame.fill" size={20} color="#8B5CF6" />
            <ThemedText style={styles.statLabel}>Calories Burned</ThemedText>
          </View>

          <ThemedText type="title" style={styles.statMainValue}>
            {totalCalories > 0 ? totalCalories : '350'}
          </ThemedText>
          <ThemedText style={styles.statUnit}>kcal</ThemedText>

          <ThemedText style={styles.statSubtext}>
            Total today
          </ThemedText>

          {/* Mini line chart */}
          <View style={styles.miniChart}>
            <View style={styles.chartLine} />
          </View>
        </Card>
      </View>

      {/* Heart Rate & Pace Card */}
      <Card style={styles.chartCard}>
        <ThemedText type="subtitle" style={styles.chartTitle}>
          Heart Rate & Pace
        </ThemedText>
        <ThemedText style={styles.chartSubtitle}>
          Last 60 minutes during activity
        </ThemedText>

        <View style={styles.dualAxisChart}>
          {/* Y-axis labels */}
          <View style={styles.yAxisLabels}>
            <ThemedText style={styles.axisLabel}>160</ThemedText>
            <ThemedText style={styles.axisLabel}>120</ThemedText>
            <ThemedText style={styles.axisLabel}>80</ThemedText>
            <ThemedText style={styles.axisLabel}>40</ThemedText>
            <ThemedText style={styles.axisLabel}>0</ThemedText>
          </View>

          {/* Chart area */}
          <View style={styles.chartArea}>
            {/* Grid lines */}
            {[0, 1, 2, 3, 4].map((i) => (
              <View key={i} style={styles.gridLine} />
            ))}

            {/* Mock chart lines - you would use a real charting library here */}
            <View style={styles.chartOverlay}>
              <ThemedText style={styles.chartPlaceholder}>
                Chart visualization area
              </ThemedText>
            </View>
          </View>

          {/* Right Y-axis labels */}
          <View style={styles.yAxisLabelsRight}>
            <ThemedText style={styles.axisLabel}>8</ThemedText>
            <ThemedText style={styles.axisLabel}>6</ThemedText>
            <ThemedText style={styles.axisLabel}>4</ThemedText>
            <ThemedText style={styles.axisLabel}>2</ThemedText>
            <ThemedText style={styles.axisLabel}>0</ThemedText>
          </View>
        </View>

        {/* X-axis labels */}
        <View style={styles.xAxisLabels}>
          {['8h', '9h', '10h', '11h', '12h', '1h', '2h', '3h'].map((label, i) => (
            <ThemedText key={i} style={styles.xAxisLabel}>{label}</ThemedText>
          ))}
        </View>

        {/* Legend */}
        <View style={styles.chartLegend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#8B5CF6' }]} />
            <ThemedText style={styles.legendText}>Heart Rate</ThemedText>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#3B82F6' }]} />
            <ThemedText style={styles.legendText}>Pace</ThemedText>
          </View>
        </View>
      </Card>

      {/* Kilometres Bar Chart Card */}
      <Card style={styles.chartCard}>
        <View style={styles.kmHeader}>
          <ThemedText type="subtitle">Kilometres</ThemedText>
          <View style={styles.toggleButtons}>
            <TouchableOpacity
              style={[styles.toggleButton, kmView === 'weekly' && styles.toggleButtonActive]}
              onPress={() => setKmView('weekly')}
            >
              <ThemedText style={[styles.toggleButtonText, kmView === 'weekly' && styles.toggleButtonTextActive]}>
                Weekly
              </ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleButton, kmView === 'monthly' && styles.toggleButtonActive]}
              onPress={() => setKmView('monthly')}
            >
              <ThemedText style={[styles.toggleButtonText, kmView === 'monthly' && styles.toggleButtonTextActive]}>
                Monthly
              </ThemedText>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.barChart}>
          {(kmView === 'weekly' ? weeklyKmData : monthlyKmData).map((value, index) => {
            const maxValue = Math.max(...(kmView === 'weekly' ? weeklyKmData : monthlyKmData));
            const height = (value / maxValue) * 120;
            return (
              <View key={index} style={styles.barWrapper}>
                <View style={[styles.bar, { height }]} />
              </View>
            );
          })}
        </View>

        {kmView === 'weekly' && (
          <View style={styles.barLabels}>
            {days.map((day, i) => (
              <ThemedText key={i} style={styles.barLabel}>{day}</ThemedText>
            ))}
          </View>
        )}
      </Card>

      {/* Recent Activities */}
      <Card style={styles.activitiesCard}>
        <ThemedText type="subtitle" style={styles.activitiesTitle}>
          Recent Activities
        </ThemedText>

        {runs.length === 0 ? (
          <>
            {/* Mock data when no runs */}
            {[
              { type: 'Upbeat Run', duration: 35, distance: 5.2, calories: 350, time: '10 min ago' },
              { type: 'Cardio Workout', duration: 70, distance: 18.5, calories: 620, time: 'Yesterday' },
              { type: 'Keeping Pace', duration: 45, distance: 1.2, calories: 400, time: '2 days ago' },
            ].map((activity, index) => (
              <View key={index} style={styles.activityItem}>
                <View style={[styles.activityIcon, { backgroundColor: getActivityColor(activity.type) }]}>
                  <ThemedText style={styles.activityIconText}>
                    {getActivityIcon(activity.type)}
                  </ThemedText>
                </View>

                <View style={styles.activityDetails}>
                  <ThemedText type="defaultSemiBold" style={styles.activityName}>
                    {activity.type}
                  </ThemedText>
                  <ThemedText style={styles.activityStats}>
                    {activity.duration} min • {activity.distance} km, {activity.calories} kcal
                  </ThemedText>
                </View>

                <ThemedText style={styles.activityTime}>
                  {activity.time}
                </ThemedText>
              </View>
            ))}
          </>
        ) : (
          runs.slice(0, 5).map((run) => (
            <View key={run.id} style={styles.activityItem}>
              <View style={styles.activityIcon}>
                <ThemedText style={styles.activityIconText}>R</ThemedText>
              </View>
              <View style={styles.activityDetails}>
                <ThemedText type="defaultSemiBold" style={styles.activityName}>Run</ThemedText>
                <ThemedText style={styles.activityStats}>
                  {Math.floor(run.duration / 60)} min • {(run.distance / 1000).toFixed(2)} km, {run.calories} kcal
                </ThemedText>
              </View>
              <ThemedText style={styles.activityTime}>
                {new Date(run.date).toLocaleDateString()}
              </ThemedText>
            </View>
          ))
        )}
      </Card>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
  },
  dropdownButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  dropdownText: {
    color: '#8B5CF6',
    fontSize: 16,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    padding: 16,
    position: 'relative',
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 6,
  },
  statLabel: {
    fontSize: 13,
    color: '#A0A0A0',
  },
  statMainValue: {
    fontSize: 36,
    fontWeight: '700',
    marginBottom: 0,
  },
  statUnit: {
    fontSize: 18,
    fontWeight: '600',
    color: '#E0E0E0',
    marginBottom: 8,
  },
  statSubtext: {
    fontSize: 12,
    color: '#A0A0A0',
  },
  progressCircle: {
    position: 'absolute',
    right: 16,
    top: 70,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#8B5CF6',
  },
  miniChart: {
    height: 30,
    marginTop: 12,
    justifyContent: 'flex-end',
  },
  chartLine: {
    height: 2,
    backgroundColor: '#8B5CF6',
    borderRadius: 1,
  },
  chartCard: {
    padding: 20,
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  chartSubtitle: {
    fontSize: 13,
    color: '#A0A0A0',
    marginBottom: 20,
  },
  dualAxisChart: {
    flexDirection: 'row',
    height: 160,
  },
  yAxisLabels: {
    width: 30,
    justifyContent: 'space-between',
    paddingRight: 8,
  },
  yAxisLabelsRight: {
    width: 30,
    justifyContent: 'space-between',
    paddingLeft: 8,
  },
  axisLabel: {
    fontSize: 11,
    color: '#A0A0A0',
  },
  chartArea: {
    flex: 1,
    justifyContent: 'space-between',
    position: 'relative',
  },
  gridLine: {
    height: 1,
    backgroundColor: '#3A3A3A',
    width: '100%',
  },
  chartOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chartPlaceholder: {
    fontSize: 12,
    color: '#666666',
  },
  xAxisLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingLeft: 38,
    paddingRight: 38,
    marginTop: 8,
  },
  xAxisLabel: {
    fontSize: 11,
    color: '#A0A0A0',
  },
  chartLegend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
    marginTop: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 13,
    color: '#E0E0E0',
  },
  kmHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  toggleButtons: {
    flexDirection: 'row',
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    padding: 2,
  },
  toggleButton: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  toggleButtonActive: {
    backgroundColor: '#8B5CF6',
  },
  toggleButtonText: {
    fontSize: 13,
    color: '#A0A0A0',
    fontWeight: '600',
  },
  toggleButtonTextActive: {
    color: '#FFFFFF',
  },
  barChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 140,
    marginBottom: 8,
  },
  barWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  bar: {
    width: '70%',
    backgroundColor: '#8B5CF6',
    borderRadius: 4,
    minHeight: 20,
  },
  barLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  barLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 11,
    color: '#A0A0A0',
  },
  activitiesCard: {
    padding: 20,
    marginBottom: 16,
  },
  activitiesTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2A2A2A',
  },
  activityIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#8B5CF6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activityIconText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  activityDetails: {
    flex: 1,
    marginLeft: 12,
  },
  activityName: {
    fontSize: 15,
    marginBottom: 4,
  },
  activityStats: {
    fontSize: 12,
    color: '#A0A0A0',
  },
  activityTime: {
    fontSize: 12,
    color: '#A0A0A0',
  },
  bottomSpacer: {
    height: 100,
  },
});