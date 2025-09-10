import GradientCard from '@/components/GradientCard';
import ModernHeader from '@/components/ModernHeader';
import QRScanner from '@/components/QRScanner';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { apiService } from '@/services/api';
import React, { useState } from 'react';
import { Alert, Dimensions, StyleSheet, Text, View , TouchableOpacity} from 'react-native';
import { Linking, Platform } from "react-native";

const { width } = Dimensions.get('window');

export default function AttendanceScreen() {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];

    const [isCheckedIn, setIsCheckedIn] = useState(false);
    const [checkInTime, setCheckInTime] = useState<string | null>(null);
    const [checkOutTime, setCheckOutTime] = useState<string | null>(null);
    const [showQRScanner, setShowQRScanner] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    ///Directions 
    const openDirections = (location: string) => {
      if (!location) {
        Alert.alert("No Location", "Location not available.");
        return;
      }

      const encodedLocation = encodeURIComponent(location);
      const url = Platform.select({
        ios: `maps://app?daddr=${encodedLocation}&directionsmode=driving`,
        android: `google.navigation:q=${encodedLocation}`,
        default: `https://www.google.com/maps/dir/?api=1&destination=${encodedLocation}`,
      });

      Linking.openURL(url).catch((err) => {
        console.error("Failed to open maps:", err);
        Linking.openURL(
          `https://www.google.com/maps/dir/?api=1&destination=${encodedLocation}`
        );
      });
    };
      

    const handleQRScan = () => {
        setShowQRScanner(true);
    };

    const handleQRCodeScanned = async (qrCode: string) => {
        setIsLoading(true);
        try {
            // Validate QR code first
            const validation = await apiService.validateQRCode(qrCode);

            if (!validation.data.valid) {
                Alert.alert('Invalid QR Code', 'This QR code is not valid for attendance tracking.');
                return;
            }

            if (validation.data.type === 'check-in' && !isCheckedIn) {
                // Check in
                const response = await apiService.checkIn(qrCode);
                if (response.status === 'success') {
                    const now = new Date().toLocaleTimeString();
                    setCheckInTime(now);
                    setIsCheckedIn(true);
                    Alert.alert('Checked In', `You checked in at ${now}`);
                } else {
                    Alert.alert('Error', 'Failed to check in. Please try again.');
                }
            } else if (validation.data.type === 'check-out' && isCheckedIn) {
                // Check out
                const response = await apiService.checkOut(qrCode);
                if (response.status === 'success') {
                    const now = new Date().toLocaleTimeString();
                    setCheckOutTime(now);
                    setIsCheckedIn(false);
                    Alert.alert('Checked Out', `You checked out at ${now}`);
                } else {
                    Alert.alert('Error', 'Failed to check out. Please try again.');
                }
            } else {
                Alert.alert(
                    'Invalid Action',
                    validation.data.type === 'check-in'
                        ? 'You are already checked in. Please check out first.'
                        : 'You need to check in first before checking out.'
                );
            }
        } catch (error) {
            console.error('QR scan error:', error);
            Alert.alert('Error', 'Failed to process QR code. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCheckIn = () => {
        const now = new Date().toLocaleTimeString();
        setCheckInTime(now);
        setIsCheckedIn(true);
        Alert.alert('Checked In', `You checked in at ${now}`);
    };

    const handleCheckOut = () => {
        const now = new Date().toLocaleTimeString();
        setCheckOutTime(now);
        setIsCheckedIn(false);
        Alert.alert('Checked Out', `You checked out at ${now}`);
    };

    return (
      <>
        <View
          style={[styles.container, { backgroundColor: colors.background }]}
        >
          <ModernHeader
            title="Attendance"
            subtitle="Scan QR code to check in/out"
            rightIcon="location.fill"
            onRightPress={() => openDirections("28 Fricker Road, Illovo")}
          />

          <View style={styles.content}>
            {/* QR Scanner Button */}
            <GradientCard
              colors={colors.gradientPrimary}
              style={styles.qrButton}
              onPress={handleQRScan}
            >
              <IconSymbol name="qrcode.viewfinder" size={60} color="white" />
              <Text style={styles.qrButtonText}>Scan QR Code</Text>
            </GradientCard>

            {/* Current Status */}
            <View
              style={[
                styles.statusCard,
                {
                  backgroundColor: colors.cardBackground,
                  borderColor: colors.border,
                },
              ]}
            >
              <View style={styles.statusHeader}>
                <IconSymbol
                  name={isCheckedIn ? "checkmark.circle.fill" : "clock.fill"}
                  size={24}
                  color={isCheckedIn ? colors.success : colors.warning}
                />
                <Text style={[styles.statusText, { color: colors.text }]}>
                  {isCheckedIn ? "Currently Checked In" : "Not Checked In"}
                </Text>
              </View>

              {checkInTime && (
                <View style={styles.timeRow}>
                  <Text style={[styles.timeLabel, { color: colors.icon }]}>
                    Check In:
                  </Text>
                  <Text style={[styles.timeValue, { color: colors.text }]}>
                    {checkInTime}
                  </Text>
                </View>
              )}

              {checkOutTime && (
                <View style={styles.timeRow}>
                  <Text style={[styles.timeLabel, { color: colors.icon }]}>
                    Check Out:
                  </Text>
                  <Text style={[styles.timeValue, { color: colors.text }]}>
                    {checkOutTime}
                  </Text>
                </View>
              )}
            </View>

            {/* Quick Actions */}
            <View style={styles.quickActions}>
              <GradientCard
                colors={
                  isCheckedIn
                    ? colors.gradientSecondary
                    : colors.gradientSuccess
                }
                style={styles.actionButton}
                onPress={isCheckedIn ? handleCheckOut : handleCheckIn}
              >
                <IconSymbol
                  name={
                    isCheckedIn
                      ? "arrow.down.circle.fill"
                      : "arrow.up.circle.fill"
                  }
                  size={24}
                  color="white"
                />
                <Text style={styles.actionButtonText}>
                  {isCheckedIn ? "Check Out" : "Check In"}
                </Text>
              </GradientCard>
            </View>

            {/* Today's Summary */}
            <View
              style={[
                styles.summaryCard,
                {
                  backgroundColor: colors.cardBackground,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={[styles.summaryTitle, { color: colors.text }]}>
                Today's Summary
              </Text>
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: colors.icon }]}>
                  Hours Attended:
                </Text>
                <Text style={[styles.summaryValue, { color: colors.text }]}>
                  0.00 hrs
                </Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: colors.icon }]}>
                  Status:
                </Text>
                <Text style={[styles.summaryValue, { color: colors.text }]}>
                  Present
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* QR Scanner Modal */}
        {showQRScanner && (
          <QRScanner
            onScan={handleQRCodeScanned}
            onClose={() => setShowQRScanner(false)}
            title={isCheckedIn ? "Scan to Check Out" : "Scan to Check In"}
          />
        )}
      </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
        padding: 20,
        paddingTop: 10,
    },
    qrButton: {
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
    },
    qrButtonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: '600',
        marginTop: 10,
    },
    statusCard: {
        padding: 20,
        borderRadius: 16,
        borderWidth: 1,
        marginBottom: 20,
    },
    statusHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
    },
    statusText: {
        fontSize: 18,
        fontWeight: '600',
        marginLeft: 10,
    },
    timeRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    timeLabel: {
        fontSize: 16,
    },
    timeValue: {
        fontSize: 16,
        fontWeight: '500',
    },
    quickActions: {
        marginBottom: 20,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    actionButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
        marginLeft: 8,
    },
    summaryCard: {
        padding: 20,
        borderRadius: 16,
        borderWidth: 1,
    },
    summaryTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 15,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    summaryLabel: {
        fontSize: 16,
    },
    summaryValue: {
        fontSize: 16,
        fontWeight: '500',
    },
});
