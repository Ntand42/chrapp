import GradientCard from '@/components/GradientCard';
import ModernHeader from '@/components/ModernHeader';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { apiService, Payslip } from '@/services/api';
import React, { useEffect, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Linking } from "react-native";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";

interface PayslipDisplay {
    id: string;
    month: string;
    year: number;
    grossPay: number;
    deductions: number;
    netPay: number;
    status: 'paid' | 'pending' | 'processing';
    downloadUrl?: string;
}

export default function PayslipsScreen() {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];
    const [refreshing, setRefreshing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [payslips, setPayslips] = useState<PayslipDisplay[]>([]);

    const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
  ];
  

    //connect hr email linking 
    const handleContactHR = () => {
      Linking.openURL("mailto:support@connecthr.co.za");
    };
    const fetchPayslips = async () => {
        try {
            const response = await apiService.getPayslips();
            if (response.status === 'success') {
                const formattedPayslips = response.data.map((payslip: Payslip) => ({
                    id: payslip.id,
                    month: monthNames[payslip.month - 1],
                    year: payslip.year,
                    grossPay: payslip.gross_pay,
                    deductions: payslip.deductions,
                    netPay: payslip.net_pay,
                    status: payslip.status,
                    downloadUrl: payslip.download_url,
                }));
                setPayslips(formattedPayslips);
            }
        } catch (error) {
            console.error('Failed to fetch payslips:', error);
            Alert.alert('Error', 'Failed to load payslips. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPayslips();
    }, []);

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchPayslips();
        setRefreshing(false);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'paid':
                return colors.success;
            case 'pending':
                return colors.warning;
            case 'processing':
                return colors.info;
            default:
                return colors.icon;
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'paid':
                return 'checkmark.circle.fill';
            case 'pending':
                return 'clock.fill';
            case 'processing':
                return 'gear.circle.fill';
            default:
                return 'questionmark.circle.fill';
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'ZAR',
        }).format(amount);
    };

    // const handleDownload = async (payslip: PayslipDisplay) => {
    //     try {
    //         const response = await apiService.downloadPayslip(payslip.id);
    //         if (response.status === 'success') {
    //             // TODO: Implement actual download functionality
    //             // For now, just show the download URL
    //             Alert.alert('Download', `Payslip download URL: ${response.data.download_url}`);
    //         } else {
    //             Alert.alert('Error', 'Failed to get download link. Please try again.');
    //         }
    //     } catch (error) {
    //         console.error('Download error:', error);
    //         Alert.alert('Error', 'Failed to download payslip. Please try again.');
    //     }
    // };
    const handleDownload = async (payslip: PayslipDisplay) => {
      if (!payslip.downloadUrl) {
        Alert.alert("Error", "No download link available for this payslip.");
        return;
      }

      try {
        const fileUri =
          FileSystem.documentDirectory + `${payslip.month}_${payslip.year}.pdf`;

        const { uri } = await FileSystem.downloadAsync(
          payslip.downloadUrl,
          fileUri
        );

        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(uri);
        } else {
          Alert.alert("Download Complete", `File saved to: ${uri}`);
        }
      } catch (error) {
        console.error("Download error:", error);
        Alert.alert("Error", "Failed to download payslip. Please try again.");
      }
    };
    
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <ModernHeader
          title="Payslips"
          subtitle="View and download your payslips"
          rightIcon="arrow.down.circle.fill"
          onRightPress={() => {
            if (payslips.length === 0) {
              Alert.alert("No Payslip", "No payslips available to download.");
              return;
            }
            handleDownload(payslips[0]); 
          }}
        />

        <ScrollView
          style={styles.content}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {/* Current Month Summary */}
          <GradientCard
            colors={colors.gradientAccent}
            style={styles.summaryCard}
          >
            <Text style={styles.summaryTitle}>Current Month</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Expected Pay:</Text>
              <Text style={styles.summaryValue}>{formatCurrency(4250.0)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Days Attended:</Text>
              <Text style={styles.summaryValue}>22 days</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Status:</Text>
              <View style={styles.statusContainer}>
                <IconSymbol name="clock.fill" size={16} color="white" />
                <Text style={styles.statusText}>Processing</Text>
              </View>
            </View>
          </GradientCard>

          {/* Payslips List */}
          <View style={styles.payslipsSection}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Previous Payslips
            </Text>

            {payslips.map((payslip) => (
              <TouchableOpacity
                key={payslip.id}
                style={[
                  styles.payslipCard,
                  {
                    backgroundColor: colors.cardBackground,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => handleDownload(payslip)}
              >
                <View style={styles.payslipHeader}>
                  <View>
                    <Text style={[styles.payslipMonth, { color: colors.text }]}>
                      {payslip.month} {payslip.year}
                    </Text>
                    <Text
                      style={[styles.payslipAmount, { color: colors.primary }]}
                    >
                      {formatCurrency(payslip.netPay)}
                    </Text>
                  </View>
                  <View style={styles.payslipActions}>
                    <View style={styles.statusContainer}>
                      <IconSymbol
                        name={getStatusIcon(payslip.status)}
                        size={16}
                        color={getStatusColor(payslip.status)}
                      />
                      <Text
                        style={[
                          styles.statusText,
                          { color: getStatusColor(payslip.status) },
                        ]}
                      >
                        {payslip.status.charAt(0).toUpperCase() +
                          payslip.status.slice(1)}
                      </Text>
                    </View>
                    <IconSymbol
                      name="arrow.down.circle.fill"
                      size={24}
                      color={colors.primary}
                    />
                  </View>
                </View>

                <View style={styles.payslipDetails}>
                  <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { color: colors.icon }]}>
                      Gross Pay:
                    </Text>
                    <Text style={[styles.detailValue, { color: colors.text }]}>
                      {formatCurrency(payslip.grossPay)}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { color: colors.icon }]}>
                      Deductions:
                    </Text>
                    <Text
                      style={[styles.detailValue, { color: colors.secondary }]}
                    >
                      -{formatCurrency(payslip.deductions)}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Help Section */}
          <View
            style={[
              styles.helpCard,
              {
                backgroundColor: colors.cardBackground,
                borderColor: colors.border,
              },
            ]}
          >
            <View style={styles.helpHeader}>
              <IconSymbol
                name="questionmark.circle.fill"
                size={24}
                color={colors.info}
              />
              <Text style={[styles.helpTitle, { color: colors.text }]}>
                Need Help?
              </Text>
            </View>
            <Text style={[styles.helpText, { color: colors.icon }]}>
              If you have questions about your payslip or need assistance,
              please contact HR.
            </Text>
            <TouchableOpacity
              style={[styles.helpButton, { backgroundColor: colors.primary }]}
              onPress={handleContactHR}
            >
              <Text style={styles.helpButtonText}>Contact HR</Text>
            </TouchableOpacity>
          </View>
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
        padding: 20,
        paddingTop: 10,
    },
    summaryCard: {
        marginBottom: 20,
    },
    summaryTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 15,
        color: 'white',
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    summaryLabel: {
        fontSize: 16,
        color: 'rgba(255, 255, 255, 0.8)',
    },
    summaryValue: {
        fontSize: 16,
        fontWeight: '500',
        color: 'white',
    },
    payslipsSection: {
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '600',
        marginBottom: 15,
    },
    payslipCard: {
        padding: 20,
        borderRadius: 16,
        borderWidth: 1,
        marginBottom: 12,
    },
    payslipHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    payslipMonth: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 4,
    },
    payslipAmount: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    payslipActions: {
        alignItems: 'flex-end',
    },
    statusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    statusText: {
        fontSize: 14,
        fontWeight: '500',
        marginLeft: 4,
    },
    payslipDetails: {
        borderTopWidth: 1,
        borderTopColor: '#e9ecef',
        paddingTop: 15,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 6,
    },
    detailLabel: {
        fontSize: 14,
    },
    detailValue: {
        fontSize: 14,
        fontWeight: '500',
    },
    helpCard: {
        padding: 20,
        borderRadius: 16,
        borderWidth: 1,
        marginBottom: 20,
    },
    helpHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    helpTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginLeft: 8,
    },
    helpText: {
        fontSize: 14,
        lineHeight: 20,
        marginBottom: 15,
    },
    helpButton: {
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    helpButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
});
