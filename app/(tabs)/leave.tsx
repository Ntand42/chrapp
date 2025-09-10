import GradientCard from "@/components/GradientCard";
import ModernHeader from "@/components/ModernHeader";
import { IconSymbol } from "@/components/ui/IconSymbol";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { apiService, LeaveBalance, LeaveRequest } from "@/services/api";
import DateTimePicker from "@react-native-community/datetimepicker";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Animated,
  Dimensions,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width, height } = Dimensions.get("window");

interface LeaveRequestDisplay {
  id: string;
  type: "annual" | "sick" | "personal" | "emergency";
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: "pending" | "approved" | "rejected";
  submittedAt: string;
}

export default function LeaveScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const [activeTab, setActiveTab] = useState<"balance" | "requests" | "apply">(
    "balance"
  );
  const [loading, setLoading] = useState(true);
  const [showDatePicker, setShowDatePicker] = useState<"start" | "end" | null>(
    null
  );
  const [tempDate, setTempDate] = useState<Date>(new Date());

  // Animation values
  const tabIndicatorAnim = useState(new Animated.Value(0))[0];

  // State for leave data
  const [leaveBalance, setLeaveBalance] = useState<LeaveBalance>({
    annual: 0,
    sick: 0,
    personal: 0,
    emergency: 0,
  });

  const [leaveRequests, setLeaveRequests] = useState<LeaveRequestDisplay[]>([]);

  useEffect(() => {
    // Animate tab indicator when tab changes
    Animated.spring(tabIndicatorAnim, {
      toValue: activeTab === "balance" ? 0 : activeTab === "requests" ? 1 : 2,
      useNativeDriver: true,
      tension: 50,
      friction: 10,
    }).start();
  }, [activeTab]);

  const fetchLeaveData = async () => {
    try {
      // Fetch leave balance
      const balanceResponse = await apiService.getLeaveBalance();
      if (balanceResponse.status === "success") {
        setLeaveBalance(balanceResponse.data);
      }

      // Fetch leave requests
      const requestsResponse = await apiService.getLeaveRequests();
      if (requestsResponse.status === "success") {
        const formattedRequests = requestsResponse.data.map(
          (request: LeaveRequest) => ({
            id: request.id,
            type: request.type,
            startDate: request.start_date,
            endDate: request.end_date,
            days: request.days,
            reason: request.reason,
            status: request.status,
            submittedAt: request.submitted_at,
          })
        );
        setLeaveRequests(formattedRequests);
      }
    } catch (error) {
      console.error("Failed to fetch leave data:", error);
      Alert.alert("Error", "Failed to load leave data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaveData();
  }, []);

  const [newRequest, setNewRequest] = useState({
    type: "annual" as LeaveRequestDisplay["type"],
    startDate: "",
    endDate: "",
    reason: "",
  });

  const formatDate = (date: Date) => {
    return date.toISOString().split("T")[0];
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === "android") {
      setShowDatePicker(null);

      if (selectedDate) {
        const formattedDate = formatDate(selectedDate);
        if (showDatePicker === "start") {
          setNewRequest((prev) => ({
            ...prev,
            startDate: formattedDate,
            endDate:
              prev.endDate && new Date(prev.endDate) < selectedDate
                ? ""
                : prev.endDate,
          }));
        } else if (showDatePicker === "end") {
          setNewRequest((prev) => ({ ...prev, endDate: formattedDate }));
        }
      }
    } else {
      if (selectedDate) {
        setTempDate(selectedDate);
      }
    }
  };
  const handleDateConfirm = () => {
    const formattedDate = formatDate(tempDate);
    if (showDatePicker === "start") {
      setNewRequest((prev) => ({
        ...prev,
        startDate: formattedDate,
        endDate:
          prev.endDate && new Date(prev.endDate) < tempDate ? "" : prev.endDate,
      }));
    } else if (showDatePicker === "end") {
      setNewRequest((prev) => ({ ...prev, endDate: formattedDate }));
    }
    setShowDatePicker(null);
  };

  //   const showDatepicker = (type: "start" | "end") => {
  //     let initialDate = new Date();

  //     if (type === "start" && newRequest.startDate) {
  //       initialDate = new Date(newRequest.startDate);
  //     } else if (type === "end") {
  //       if (newRequest.startDate) {
  //         initialDate = new Date(newRequest.startDate);
  //       }
  //       if (newRequest.endDate) {
  //         initialDate = new Date(newRequest.endDate);
  //       }
  //     }

  //     setTempDate(initialDate);
  //     setShowDatePicker(type);
  //   };
  const showDatepicker = (type: "start" | "end") => {
    let initialDate = new Date();

    if (type === "start") {
  
      if (newRequest.startDate) {
        initialDate = new Date(newRequest.startDate);
      }
    } else if (type === "end") {
   
      if (newRequest.endDate) {
        initialDate = new Date(newRequest.endDate);
      } else if (newRequest.startDate) {
        initialDate = new Date(newRequest.startDate);
      }
    }

    setTempDate(initialDate);
    setShowDatePicker(type);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return colors.success;
      case "pending":
        return colors.warning;
      case "rejected":
        return colors.error;
      default:
        return colors.icon;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return "checkmark.circle.fill";
      case "pending":
        return "clock.fill";
      case "rejected":
        return "xmark.circle.fill";
      default:
        return "questionmark.circle.fill";
    }
  };

  const getLeaveTypeColor = (type: string) => {
    switch (type) {
      case "annual":
        return colors.primary;
      case "sick":
        return colors.secondary;
      case "personal":
        return colors.info;
      case "emergency":
        return colors.error;
      default:
        return colors.icon;
    }
  };

  const getLeaveTypeIcon = (type: string) => {
    switch (type) {
      case "annual":
        return "sun.max.fill";
      case "sick":
        return "cross.case.fill";
      case "personal":
        return "person.fill";
      case "emergency":
        return "exclamationmark.triangle.fill";
      default:
        return "questionmark.circle.fill";
    }
  };

  const handleSubmitRequest = async () => {
    if (!newRequest.startDate || !newRequest.endDate || !newRequest.reason) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    const payload = {
      type: newRequest.type,
      start_date: newRequest.startDate,
      end_date: newRequest.endDate,
      reason: newRequest.reason,
    };

    console.log("payload///////////////////////////", payload);

    try {
      const response = await apiService.submitLeaveRequest(payload);

      if (response.status === "success") {
        Alert.alert("Success", "Leave request submitted successfully");

        // Clear form data after successful submission
        setNewRequest({
          type: "annual",
          startDate: "",
          endDate: "",
          reason: "",
        });

        fetchLeaveData();
        setActiveTab("requests");
      } else {
        Alert.alert(
          "Error",
          "Failed to submit leave request. Please try again."
        );
      }
    } catch (error) {
      console.error("Submit request error:", error);
      Alert.alert("Error", "Failed to submit leave request. Please try again.");
    }
  };

  const calculateDays = () => {
    if (newRequest.startDate && newRequest.endDate) {
      const start = new Date(newRequest.startDate);
      const end = new Date(newRequest.endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      return diffDays;
    }
    return 0;
  };

  const renderDateInput = (type: "start" | "end") => {
    const date = type === "start" ? newRequest.startDate : newRequest.endDate;
    const label = type === "start" ? "Start Date" : "End Date";
    const placeholder =
      type === "start" ? "Select date" : "Select  date";

    return (
      <View style={styles.dateInputContainer}>
        <Text style={[styles.formLabel, { color: colors.text }]}>{label}</Text>
        <TouchableOpacity
          style={[
            styles.dateInput,
            {
              backgroundColor: colors.background,
              borderColor: colors.border,
            },
          ]}
          onPress={() => showDatepicker(type)}
        >
          <IconSymbol name="calendar" size={20} color={colors.icon} />
          <Text
            style={[
              styles.dateInputText,
              { color: date ? colors.text : colors.icon },
            ]}
          >
            {date ? new Date(date).toLocaleDateString() : placeholder}
          </Text>
          <IconSymbol
            name="chevron.down"
            size={16}
            color={colors.icon}
            style={{ marginLeft: "auto" }}
          />
        </TouchableOpacity>
      </View>
    );
  };

  const renderDatePicker = () => {
    if (!showDatePicker) return null;

    let minimumDate = new Date();
    let maximumDate = new Date();
    maximumDate.setFullYear(maximumDate.getFullYear() + 2);

    if (showDatePicker === "end" && newRequest.startDate) {
      minimumDate = new Date(newRequest.startDate);
    }

    if (Platform.OS === "android") {
      return (
        <DateTimePicker
          value={tempDate}
          mode="date"
          display="default"
          onChange={handleDateChange}
          minimumDate={minimumDate}
          maximumDate={maximumDate}
        />
      );
    }

    
    return (
      <Modal
        transparent={true}
        animationType="fade" 
        visible={showDatePicker !== null}
        onRequestClose={() => setShowDatePicker(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View
              style={[
                styles.datePickerModal,
                { backgroundColor: colors.cardBackground },
              ]}
            >
              <View
                style={[
                  styles.datePickerHeader,
                  { backgroundColor: colors.cardBackground },
                ]}
              >
                <TouchableOpacity
                  onPress={() => setShowDatePicker(null)}
                  style={styles.datePickerHeaderButton}
                >
                  <Text
                    style={[styles.datePickerButton, { color: colors.error }]}
                  >
                    Cancel
                  </Text>
                </TouchableOpacity>
                <Text style={[styles.datePickerTitle, { color: colors.text }]}>
                  Select {showDatePicker === "start" ? "Start" : "End"} Date
                </Text>
                <TouchableOpacity
                  onPress={handleDateConfirm}
                  style={styles.datePickerHeaderButton}
                >
                  <Text
                    style={[styles.datePickerButton, { color: colors.primary }]}
                  >
                    Done
                  </Text>
                </TouchableOpacity>
              </View>
              <DateTimePicker
                value={tempDate}
                mode="date"
                display="inline"
                onChange={handleDateChange}
                minimumDate={minimumDate}
                maximumDate={maximumDate}
                style={styles.datePicker}
              />
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  const renderBalanceTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        Your Leave Balance
      </Text>
      <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
        Available leave days for the current period
      </Text>

      <View style={styles.balanceGrid}>
        <GradientCard
          colors={colors.gradientPrimary}
          style={styles.balanceCard}
        >
          <View
            style={[
              styles.balanceIcon,
              { backgroundColor: "rgba(255, 255, 255, 0.2)" },
            ]}
          >
            <IconSymbol name="sun.max.fill" size={28} color="white" />
          </View>
          <Text style={styles.balanceType}>Annual Leave</Text>
          <Text style={styles.balanceDays}>{leaveBalance.annual} days</Text>
          <Text style={styles.balanceSubtext}>Paid time off</Text>
        </GradientCard>

        <GradientCard
          colors={colors.gradientSecondary}
          style={styles.balanceCard}
        >
          <View
            style={[
              styles.balanceIcon,
              { backgroundColor: "rgba(255, 255, 255, 0.2)" },
            ]}
          >
            <IconSymbol name="cross.case.fill" size={28} color="white" />
          </View>
          <Text style={styles.balanceType}>Sick Leave</Text>
          <Text style={styles.balanceDays}>{leaveBalance.sick} days</Text>
          <Text style={styles.balanceSubtext}>Medical needs</Text>
        </GradientCard>

        <GradientCard colors={colors.gradientInfo} style={styles.balanceCard}>
          <View
            style={[
              styles.balanceIcon,
              { backgroundColor: "rgba(255, 255, 255, 0.2)" },
            ]}
          >
            <IconSymbol name="person.fill" size={28} color="white" />
          </View>
          <Text style={styles.balanceType}>Personal Leave</Text>
          <Text style={styles.balanceDays}>{leaveBalance.personal} days</Text>
          <Text style={styles.balanceSubtext}>Personal matters</Text>
        </GradientCard>

        <GradientCard colors={colors.gradientError} style={styles.balanceCard}>
          <View
            style={[
              styles.balanceIcon,
              { backgroundColor: "rgba(255, 255, 255, 0.2)" },
            ]}
          >
            <IconSymbol
              name="exclamationmark.triangle.fill"
              size={28}
              color="white"
            />
          </View>
          <Text style={styles.balanceType}>Emergency Leave</Text>
          <Text style={styles.balanceDays}>{leaveBalance.emergency} days</Text>
          <Text style={styles.balanceSubtext}>Urgent situations</Text>
        </GradientCard>
      </View>

      <View
        style={[styles.summaryCard, { backgroundColor: colors.cardBackground }]}
      >
        <Text style={[styles.summaryTitle, { color: colors.text }]}>
          Total Available Leave
        </Text>
        <Text style={[styles.summaryTotal, { color: colors.primary }]}>
          {leaveBalance.annual +
            leaveBalance.sick +
            leaveBalance.personal +
            leaveBalance.emergency}{" "}
          days
        </Text>
        <Text style={[styles.summaryText, { color: colors.textSecondary }]}>
          Combined across all leave types
        </Text>
      </View>
    </ScrollView>
  );

  const renderRequestsTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false} >
      <View style={styles.requestsHeader}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Your Leave Requests
        </Text>
        <Text style={[styles.requestsCount, { color: colors.textSecondary }]}>
          {leaveRequests.length} request{leaveRequests.length !== 1 ? "s" : ""}
        </Text>
      </View>

      {leaveRequests.length === 0 ? (
        <View style={styles.emptyState}>
          <IconSymbol name="doc.text" size={64} color={colors.icon} />
          <Text style={[styles.emptyStateText, { color: colors.text }]}>
            No leave requests yet
          </Text>
          <Text
            style={[styles.emptyStateSubtext, { color: colors.textSecondary }]}
          >
            Submit your first leave request to get started
          </Text>
          <TouchableOpacity
            style={[
              styles.emptyStateButton,
              { backgroundColor: colors.primary },
            ]}
            onPress={() => setActiveTab("apply")}
          >
            <Text style={styles.emptyStateButtonText}>Apply for Leave</Text>
          </TouchableOpacity>
        </View>
      ) : (
        leaveRequests.map((request) => (
          <View
            key={request.id}
            style={[
              styles.requestCard,
              { backgroundColor: colors.cardBackground },
            ]}
          >
            <View style={styles.requestHeader}>
              <View style={styles.requestTypeBadge}>
                <IconSymbol
                  name={getLeaveTypeIcon(request.type)}
                  size={16}
                  color={getLeaveTypeColor(request.type)}
                />
                <Text
                  style={[
                    styles.requestType,
                    { color: getLeaveTypeColor(request.type) },
                  ]}
                >
                  {request.type.charAt(0).toUpperCase() + request.type.slice(1)}
                </Text>
              </View>
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: getStatusColor(request.status) + "20" },
                ]}
              >
                <IconSymbol
                  name={getStatusIcon(request.status)}
                  size={14}
                  color={getStatusColor(request.status)}
                />
                <Text
                  style={[
                    styles.statusText,
                    { color: getStatusColor(request.status) },
                  ]}
                >
                  {request.status.charAt(0).toUpperCase() +
                    request.status.slice(1)}
                </Text>
              </View>
            </View>

            <View style={styles.requestDates}>
              <IconSymbol name="calendar" size={16} color={colors.icon} />
              <Text style={[styles.requestDateText, { color: colors.text }]}>
                {request.startDate} - {request.endDate}
              </Text>
              <Text style={[styles.requestDays, { color: colors.primary }]}>
                • {request.days} day{request.days > 1 ? "s" : ""}
              </Text>
            </View>

            <Text style={[styles.requestReason, { color: colors.text }]}>
              {request.reason}
            </Text>

            <View style={styles.requestFooter}>
              <Text
                style={[styles.requestDate, { color: colors.textSecondary }]}
              >
                Submitted: {request.submittedAt}
              </Text>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );

  const renderApplyTab = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        Apply for Leave
      </Text>
      <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
        Fill out the form below to submit your leave request
      </Text>

      <View
        style={[styles.formCard, { backgroundColor: colors.cardBackground }]}
      >
        <Text style={[styles.formLabel, { color: colors.text }]}>
          Leave Type
        </Text>
        <View style={styles.typeButtons}>
          {(["annual", "sick", "personal", "emergency"] as const).map(
            (type) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.typeButton,
                  {
                    backgroundColor:
                      newRequest.type === type
                        ? getLeaveTypeColor(type)
                        : "transparent",
                    borderColor: getLeaveTypeColor(type),
                  },
                ]}
                onPress={() => setNewRequest({ ...newRequest, type })}
              >
                <IconSymbol
                  name={getLeaveTypeIcon(type)}
                  size={18}
                  color={
                    newRequest.type === type ? "white" : getLeaveTypeColor(type)
                  }
                />
                <Text
                  style={[
                    styles.typeButtonText,
                    {
                      color:
                        newRequest.type === type
                          ? "white"
                          : getLeaveTypeColor(type),
                    },
                  ]}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </Text>
              </TouchableOpacity>
            )
          )}
        </View>

        <View style={styles.dateRow}>
          {renderDateInput("start")}
          {renderDateInput("end")}
        </View>

        {newRequest.startDate && newRequest.endDate && (
          <View style={styles.daysCalculation}>
            <Text style={[styles.daysText, { color: colors.primary }]}>
              Total: {calculateDays()} day{calculateDays() > 1 ? "s" : ""}
            </Text>
          </View>
        )}

        <Text style={[styles.formLabel, { color: colors.text }]}>Reason</Text>
        <TextInput
          style={[
            styles.formTextArea,
            {
              backgroundColor: colors.background,
              borderColor: colors.border,
              color: colors.text,
            },
          ]}
          value={newRequest.reason}
          onChangeText={(text) =>
            setNewRequest({ ...newRequest, reason: text })
          }
          placeholder="Please provide a reason for your leave request..."
          placeholderTextColor={colors.icon}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />

        <TouchableOpacity
          style={[styles.submitButton, { backgroundColor: colors.primary }]}
          onPress={handleSubmitRequest}
        >
          <IconSymbol name="paperplane.fill" size={20} color="white" />
          <Text style={styles.submitButtonText}>Submit Request</Text>
        </TouchableOpacity>
      </View>

      {renderDatePicker()}
    </ScrollView>
  );

  const tabIndicatorPosition = tabIndicatorAnim.interpolate({
    inputRange: [0, 1, 2],
    outputRange: [0, width / 3, (width / 3) * 2],
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ModernHeader
        title="Leave Management"
        subtitle="Manage your leave requests and balance"
        rightIcon="calendar.badge.plus"
        onRightPress={() => setActiveTab("apply")}
      />

      <SafeAreaView style={styles.content} edges={["bottom"]}>
        <View style={styles.tabContainer}>
          <Animated.View
            style={[
              styles.tabIndicator,
              {
                transform: [{ translateX: tabIndicatorPosition }],
                backgroundColor: colors.primary,
              },
            ]}
          />

          <TouchableOpacity
            style={styles.tab}
            onPress={() => setActiveTab("balance")}
          >
            <IconSymbol
              name="chart.pie.fill"
              size={20}
              color={activeTab === "balance" ? "white" : colors.icon}
            />

            <Text
              style={[
                styles.tabText,
                { color: activeTab === "balance" ? "white" : colors.text },
              ]}
            >
              Balance
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tab}
            onPress={() => setActiveTab("requests")}
          >
            <IconSymbol
              name="list.bullet"
              size={20}
              color={activeTab === "requests" ? "white" : colors.icon}
            />
            <Text
              style={[
                styles.tabText,
                { color: activeTab === "requests" ? "white" : colors.text },
              ]}
            >
              Requests
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tab}
            onPress={() => setActiveTab("apply")}
          >
            <IconSymbol
              name="plus.circle.fill"
              size={20}
              color={activeTab === "apply" ? "white" : colors.icon}
            />
            <Text
              style={[
                styles.tabText,
                { color: activeTab === "apply" ? "white" : colors.text },
              ]}
            >
              Apply
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.tabContentContainer}>
          {activeTab === "balance" && renderBalanceTab()}
          {activeTab === "requests" && renderRequestsTab()}
          {activeTab === "apply" && renderApplyTab()}
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "rgba(0, 0, 0, 0.05)",
    marginHorizontal: 20,
    borderRadius: 12,
    marginBottom: 20,
    position: "relative",
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    zIndex: 2,
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 8,
  },
  tabIndicator: {
    position: "absolute",
    top: 4,
    bottom: 4,
    left: 4,
    width: `${100 / 3 - 2.7}%`,
    borderRadius: 10,
    zIndex: 1,
  },
  tabContentContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  tabContent: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 16,
    marginBottom: 24,
  },
  balanceGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  balanceCard: {
    width: "48%",
    alignItems: "center",
    marginBottom: 16,
    padding: 20,
  },
  balanceIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  balanceType: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
    color: "white",
    textAlign: "center",
  },
  balanceDays: {
    fontSize: 28,
    fontWeight: "bold",
    color: "white",
    marginBottom: 4,
  },
  balanceSubtext: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.8)",
    textAlign: "center",
  },
  summaryCard: {
    padding: 24,
    borderRadius: 16,
    alignItems: "center",
    marginBottom: 20,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
  },
  summaryTotal: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 4,
  },
  summaryText: {
    fontSize: 14,
  },
  requestsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  requestsCount: {
    fontSize: 14,
    fontWeight: "500",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 24,
  },
  emptyStateButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
  },
  emptyStateButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  requestCard: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  requestHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  requestTypeBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.05)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  requestType: {
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 6,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 4,
  },
  requestDates: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  requestDateText: {
    fontSize: 14,
    marginLeft: 8,
    marginRight: 8,
  },
  requestDays: {
    fontSize: 14,
    fontWeight: "600",
  },
  requestReason: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 16,
  },
  requestFooter: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  requestDate: {
    fontSize: 12,
  },
  formCard: {
    padding: 24,
    borderRadius: 16,
    marginBottom: 20,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
  },
  typeButtons: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 20,
  },
  typeButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 2,
    marginRight: 12,
    marginBottom: 12,
  },
  typeButtonText: {
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 8,
  },
  dateRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  dateInputContainer: {
    width: "48%",
  },
  dateInput: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    height: 48,
  },
  dateInputText: {
    fontSize: 16,
    marginLeft: 8,
    flex: 1,
  },
  daysCalculation: {
    alignItems: "center",
    marginBottom: 20,
  },
  daysText: {
    fontSize: 16,
    fontWeight: "600",
  },
  formTextArea: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    marginBottom: 24,
    minHeight: 120,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center", 
    alignItems: "center",
    paddingHorizontal: 20, 
  },

  modalContainer: {
    width: "100%",
    maxWidth: 400, 
    alignItems: "center",
  },

  datePickerModal: {
    width: "100%",
    borderRadius: 20, 
    paddingBottom: 20, 
    shadowColor: "#000", 
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 10, 
  },

  datePickerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 0, 0, 0.1)",
    borderTopLeftRadius: 20, 
    borderTopRightRadius: 20,
  },

  datePickerHeaderButton: {
    minWidth: 60, 
    alignItems: "center",
  },

  datePickerTitle: {
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
    flex: 1,
  },

  datePickerButton: {
    fontSize: 16,
    fontWeight: "600",
  },

  datePicker: {
    width: "100%",
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  datePickerIOS: {
    height: 216,
  },

  submitButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 12,
  },
  submitButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
});
