import GradientCard from "@/components/GradientCard";
import ModernHeader from "@/components/ModernHeader";
import Skeleton from "@/components/Skeleton";
import { IconSymbol } from "@/components/ui/IconSymbol";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { apiService } from "@/services/api";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Animated,
  Dimensions,
  Easing,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width } = Dimensions.get("window");

interface AttendanceSummary {
  todayHours: number;
  weekHours: number;
  monthHours: number;
  todayEarnings: number;
  weekEarnings: number;
  monthEarnings: number;
  attendanceRate: number;
  daysWorked: number;
  totalDays: number;
}

export default function DashboardScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  // Animation values
  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(50))[0];

  // State for dashboard data
  const [summary, setSummary] = useState<AttendanceSummary>({
    todayHours: 0,
    weekHours: 0,
    monthHours: 0,
    todayEarnings: 0,
    weekEarnings: 0,
    monthEarnings: 0,
    attendanceRate: 0,
    daysWorked: 0,
    totalDays: 0,
  });

  //navigate to login test
  const handleLogin = () => {
    router.push("/auth/login");
  };

  useEffect(() => {
    // Animate content on load
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await apiService.getDashboardSummary();
      if (response.status === "success") {
        const data = response.data;
        setSummary({
          todayHours: data.today_hours,
          weekHours: data.week_hours,
          monthHours: data.month_hours,
          todayEarnings: data.today_earnings,
          weekEarnings: data.week_earnings,
          monthEarnings: data.month_earnings,
          attendanceRate: data.attendance_rate,
          daysWorked: data.days_worked,
          totalDays: data.total_days,
        });
      }
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
      Alert.alert("Error", "Failed to load dashboard data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-ZA", {
      style: "currency",
      currency: "ZAR",
    }).format(amount);
  };

  const formatHours = (hours: number) => {
    return `${hours.toFixed(1)}h`;
  };

  const renderProgressCircle = (percentage: number, size: number = 60) => {
    const strokeWidth = 4;
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
      <View style={[styles.progressCircle, { width: size, height: size }]}>
        <View style={styles.progressBackground} />
        <View
          style={[
            styles.progressFill,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
            },
          ]}
        >
          <Text style={styles.progressText}>{percentage}%</Text>
        </View>
        <View style={styles.progressTrack} />
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ModernHeader
        title="Dashboard"
        subtitle="Welcome back!"
        rightIcon="bell.fill"
        onRightPress={handleLogin}
      />

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}
        >
          {/* Quick Stats */}
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Today's Overview
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.horizontalScroll}
            contentContainerStyle={styles.statsContainer}
          >
            {loading ? (
              <>
                <View
                  style={[
                    styles.statCard,
                    styles.statCardHorizontal,
                    { backgroundColor: colors.cardBackground },
                  ]}
                >
                  <Skeleton
                    width={44}
                    height={44}
                    borderRadius={22}
                    style={{ marginBottom: 12 }}
                  />
                  <Skeleton
                    width={60}
                    height={24}
                    style={{ marginBottom: 4 }}
                  />
                  <Skeleton width={80} height={14} />
                </View>
                <View
                  style={[
                    styles.statCard,
                    styles.statCardHorizontal,
                    { backgroundColor: colors.cardBackground },
                  ]}
                >
                  <Skeleton
                    width={44}
                    height={44}
                    borderRadius={22}
                    style={{ marginBottom: 12 }}
                  />
                  <Skeleton
                    width={60}
                    height={24}
                    style={{ marginBottom: 4 }}
                  />
                  <Skeleton width={80} height={14} />
                </View>
                <View
                  style={[
                    styles.statCard,
                    styles.statCardHorizontal,
                    { backgroundColor: colors.cardBackground },
                  ]}
                >
                  <Skeleton
                    width={44}
                    height={44}
                    borderRadius={22}
                    style={{ marginBottom: 12 }}
                  />
                  <Skeleton
                    width={60}
                    height={24}
                    style={{ marginBottom: 4 }}
                  />
                  <Skeleton width={80} height={14} />
                </View>
              </>
            ) : (
              <>
                <GradientCard
                  colors={colors.gradientPrimary}
                  style={[styles.statCard, styles.statCardHorizontal]}
                >
                  <View style={styles.statIconContainer}>
                    <IconSymbol name="clock.fill" size={22} color="white" />
                  </View>
                  <Text style={styles.statValue}>
                    {formatHours(summary.todayHours)}
                  </Text>
                  <Text style={styles.statLabel}>Hours Today</Text>
                </GradientCard>

                <GradientCard
                  colors={colors.gradientSecondary}
                  style={[styles.statCard, styles.statCardHorizontal]}
                >
                  <View style={styles.statIconContainer}>
                    <IconSymbol
                      name="dollarsign.circle.fill"
                      size={22}
                      color="white"
                    />
                  </View>
                  <Text style={styles.statValue}>
                    {formatCurrency(summary.todayEarnings)}
                  </Text>
                  <Text style={styles.statLabel}>Earned Today</Text>
                </GradientCard>

                <GradientCard
                  colors={colors.gradientInfo}
                  style={[styles.statCard, styles.statCardHorizontal]}
                >
                  <View style={styles.statIconContainer}>
                    <IconSymbol
                      name="checkmark.circle.fill"
                      size={22}
                      color="white"
                    />
                  </View>
                  <Text style={styles.statValue}>
                    {summary.daysWorked}/{summary.totalDays}
                  </Text>
                  <Text style={styles.statLabel}>Days Worked</Text>
                </GradientCard>
              </>
            )}
          </ScrollView>

          {/* Earnings Overview */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Earnings
            </Text>
            <GradientCard
              colors={colors.gradientAccent}
              style={styles.earningsCard}
            >
              <View style={styles.cardHeader}>
                <View
                  style={[
                    styles.cardIcon,
                    { backgroundColor: "rgba(255, 255, 255, 0.2)" },
                  ]}
                >
                  <IconSymbol
                    name="dollarsign.circle.fill"
                    size={24}
                    color="white"
                  />
                </View>
                <View>
                  <Text style={styles.cardTitle}>Earnings Overview</Text>
                  <Text style={styles.cardSubtitle}>
                    This month's performance
                  </Text>
                </View>
              </View>

              <View style={styles.earningsGrid}>
                <View style={styles.earningsItem}>
                  <Text style={styles.earningsLabel}>Today</Text>
                  <Text style={styles.earningsValue}>
                    {formatCurrency(summary.todayEarnings)}
                  </Text>
                </View>

                <View style={styles.earningsDivider} />

                <View style={styles.earningsItem}>
                  <Text style={styles.earningsLabel}>This Week</Text>
                  <Text style={styles.earningsValue}>
                    {formatCurrency(summary.weekEarnings)}
                  </Text>
                </View>

                <View style={styles.earningsDivider} />

                <View style={styles.earningsItem}>
                  <Text style={styles.earningsLabel}>This Month</Text>
                  <Text
                    style={[styles.earningsValue, styles.earningsHighlight]}
                  >
                    {formatCurrency(summary.monthEarnings)}
                  </Text>
                </View>
              </View>
            </GradientCard>
          </View>

          {/* Stats Grid */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Performance
            </Text>
            <View style={styles.statsGrid}>
              <View
                style={[
                  styles.statTile,
                  { backgroundColor: colors.cardBackground },
                ]}
              >
                <View
                  style={[
                    styles.statTileIcon,
                    { backgroundColor: colors.primary + "20" },
                  ]}
                >
                  <IconSymbol
                    name="clock.fill"
                    size={20}
                    color={colors.primary}
                  />
                </View>
                <Text style={[styles.statTileValue, { color: colors.text }]}>
                  {formatHours(summary.weekHours)}
                </Text>
                <Text
                  style={[
                    styles.statTileLabel,
                    { color: colors.textSecondary },
                  ]}
                >
                  Weekly Hours
                </Text>
              </View>

              <View
                style={[
                  styles.statTile,
                  { backgroundColor: colors.cardBackground },
                ]}
              >
                <View
                  style={[
                    styles.statTileIcon,
                    { backgroundColor: colors.info + "20" },
                  ]}
                >
                  <IconSymbol
                    name="chart.bar.fill"
                    size={20}
                    color={colors.info}
                  />
                </View>
                <Text style={[styles.statTileValue, { color: colors.text }]}>
                  {formatHours(summary.monthHours)}
                </Text>
                <Text
                  style={[
                    styles.statTileLabel,
                    { color: colors.textSecondary },
                  ]}
                >
                  Monthly Hours
                </Text>
              </View>

              <View
                style={[
                  styles.statTile,
                  { backgroundColor: colors.cardBackground },
                ]}
              >
                <View
                  style={[
                    styles.statTileIcon,
                    { backgroundColor: colors.success + "20" },
                  ]}
                >
                  <IconSymbol name="percent" size={20} color={colors.success} />
                </View>
                {renderProgressCircle(summary.attendanceRate, 70)}
                <Text
                  style={[
                    styles.statTileLabel,
                    { color: colors.textSecondary },
                  ]}
                >
                  Attendance Rate
                </Text>
              </View>
            </View>
          </View>

          {/* Quick Actions */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Quick Actions
            </Text>
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  { backgroundColor: colors.primary },
                ]}
                onPress={() => router.push("/attendance")}
              >
                <View style={styles.actionButtonIcon}>
                  <IconSymbol
                    name="qrcode.viewfinder"
                    size={22}
                    color="white"
                  />
                </View>
                <Text style={styles.actionButtonText}>Check In</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: colors.info }]}
                onPress={() => router.push("/leave")}
              >
                <View style={styles.actionButtonIcon}>
                  <IconSymbol name="calendar" size={22} color="white" />
                </View>
                <Text style={styles.actionButtonText}>Leave</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.actionButton,
                  { backgroundColor: colors.success },
                ]}
                onPress={() => router.push("/payslips")}
              >
                <View style={styles.actionButtonIcon}>
                  <IconSymbol name="doc.text.fill" size={22} color="white" />
                </View>
                <Text style={styles.actionButtonText}>Payslips</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Recent Activity */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Recent Activity
              </Text>
              <TouchableOpacity>
                <Text style={[styles.seeAllText, { color: colors.primary }]}>
                  See All
                </Text>
              </TouchableOpacity>
            </View>

            <View
              style={[
                styles.activityCard,
                { backgroundColor: colors.cardBackground },
              ]}
            >
              <View style={styles.activityItem}>
                <View
                  style={[
                    styles.activityIcon,
                    { backgroundColor: colors.success + "20" },
                  ]}
                >
                  <IconSymbol
                    name="arrow.up.circle.fill"
                    size={18}
                    color={colors.success}
                  />
                </View>
                <View style={styles.activityContent}>
                  <Text style={[styles.activityText, { color: colors.text }]}>
                    Checked in at 9:00 AM
                  </Text>
                  <Text
                    style={[
                      styles.activityTime,
                      { color: colors.textSecondary },
                    ]}
                  >
                    Today • Office
                  </Text>
                </View>
                <Text
                  style={[styles.activityStatus, { color: colors.success }]}
                >
                  Completed
                </Text>
              </View>

              <View style={styles.divider} />

              <View style={styles.activityItem}>
                <View
                  style={[
                    styles.activityIcon,
                    { backgroundColor: colors.info + "20" },
                  ]}
                >
                  <IconSymbol name="calendar" size={18} color={colors.info} />
                </View>
                <View style={styles.activityContent}>
                  <Text style={[styles.activityText, { color: colors.text }]}>
                    Leave request approved
                  </Text>
                  <Text
                    style={[
                      styles.activityTime,
                      { color: colors.textSecondary },
                    ]}
                  >
                    Yesterday • Sick Leave
                  </Text>
                </View>
                <Text
                  style={[styles.activityStatus, { color: colors.success }]}
                >
                  Approved
                </Text>
              </View>

              <View style={styles.divider} />

              <View style={styles.activityItem}>
                <View
                  style={[
                    styles.activityIcon,
                    { backgroundColor: colors.primary + "20" },
                  ]}
                >
                  <IconSymbol
                    name="doc.text.fill"
                    size={18}
                    color={colors.primary}
                  />
                </View>
                <View style={styles.activityContent}>
                  <Text style={[styles.activityText, { color: colors.text }]}>
                    Payslip available for download
                  </Text>
                  <Text
                    style={[
                      styles.activityTime,
                      { color: colors.textSecondary },
                    ]}
                  >
                    2 days ago • September
                  </Text>
                </View>
                <Text
                  style={[styles.activityStatus, { color: colors.primary }]}
                >
                  New
                </Text>
              </View>
            </View>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 16,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: "600",
  },
  horizontalScroll: {
    marginHorizontal: -16,
  },
  statsContainer: {
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  statCard: {
    padding: 20,
    borderRadius: 16,
    alignItems: "center",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statCardHorizontal: {
    width: width * 0.65,
    marginRight: 12,
  },
  statIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 4,
    color: "white",
  },
  statLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "rgba(255, 255, 255, 0.85)",
  },
  earningsCard: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  cardIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "white",
  },
  cardSubtitle: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.7)",
    marginTop: 2,
  },
  earningsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  earningsItem: {
    alignItems: "center",
    flex: 1,
  },
  earningsLabel: {
    fontSize: 14,
    marginBottom: 6,
    color: "rgba(255, 255, 255, 0.8)",
    fontWeight: "500",
  },
  earningsValue: {
    fontSize: 16,
    fontWeight: "600",
    color: "white",
  },
  earningsHighlight: {
    fontSize: 18,
    fontWeight: "700",
  },
  earningsDivider: {
    width: 1,
    height: 40,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  statTile: {
    width: "48%",
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  statTileIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  statTileValue: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 4,
  },
  statTileLabel: {
    fontSize: 13,
    fontWeight: "500",
    textAlign: "center",
  },
  progressCircle: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  progressBackground: {
    position: "absolute",
    width: "100%",
    height: "100%",
    borderRadius: 30,
    backgroundColor: "rgba(0, 0, 0, 0.05)",
  },
  progressFill: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(76, 175, 80, 0.1)",
  },
  progressTrack: {
    position: "absolute",
    width: "100%",
    height: "100%",
    borderRadius: 30,
    borderWidth: 4,
    borderColor: "#4CAF50",
    borderLeftColor: "transparent",
    borderBottomColor: "transparent",
    transform: [{ rotate: "-45deg" }],
  },
  progressText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#4CAF50",
  },
  actionButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 12,
    marginRight: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  actionButtonIcon: {
    marginRight: 8,
  },
  actionButtonText: {
    color: "white",
    fontSize: 14,
    fontWeight: "600",
  },
  activityCard: {
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  activityItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },
  activityIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityText: {
    fontSize: 15,
    fontWeight: "500",
    marginBottom: 2,
  },
  activityTime: {
    fontSize: 13,
  },
  activityStatus: {
    fontSize: 12,
    fontWeight: "600",
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(0, 0, 0, 0.08)",
    marginVertical: 4,
  },
});
