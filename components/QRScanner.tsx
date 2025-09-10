import { IconSymbol } from "@/components/ui/IconSymbol";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { CameraType, CameraView, useCameraPermissions } from "expo-camera";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Animated,
  Dimensions,
  Easing,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  StatusBar,
} from "react-native";

const { width, height } = Dimensions.get("window");

interface QRScannerProps {
  onScan: (data: string) => void;
  onClose: () => void;
  title?: string;
}

export default function QRScanner({
  onScan,
  onClose,
  title = "Scan QR Code",
}: QRScannerProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [facing, setFacing] = useState<CameraType>("back");
  const [isActive, setIsActive] = useState(true);
  const scanLineAnim = new Animated.Value(0);

  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  useEffect(() => {
    let animation: Animated.CompositeAnimation | null = null;

    if (isActive && !scanned) {
      animation = Animated.loop(
        Animated.sequence([
          Animated.timing(scanLineAnim, {
            toValue: 1,
            duration: 2000,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
          Animated.timing(scanLineAnim, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      );
      animation.start();
    }

    return () => {
      if (animation) {
        animation.stop();
      }
    };
  }, [isActive, scanned]);

  const handleBarCodeScanned = ({
    type,
    data,
  }: {
    type: string;
    data: string;
  }) => {
    if (scanned) return;

    setScanned(true);
    setIsActive(false);

    // Validate QR code format (basic validation)
    if (data && data.length > 0) {
      onScan(data);
    
      setTimeout(() => {
        onClose();
      }, 1500);
    } else {
      Alert.alert("Invalid QR Code", "Please scan a valid QR code.");
      setScanned(false);
      setIsActive(true);
    }
  };

  const toggleCameraFacing = () => {
    setFacing((current) => (current === "back" ? "front" : "back"));
  };

  const resetScanner = () => {
    setScanned(false);
    setIsActive(true);
  };

  const handleClose = () => {
    setIsActive(false);
    onClose();
  };

  const scanLinePosition = scanLineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, width * 0.7 - 4],
  });

  if (!permission) {
    return (
      <View style={styles.fullScreenContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#000" />
        <View
          style={[styles.container, { backgroundColor: colors.background }]}
        >
          <Text style={[styles.message, { color: colors.text }]}>
            Requesting camera permission...
          </Text>
        </View>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.fullScreenContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#000" />
        <View
          style={[styles.container, { backgroundColor: colors.background }]}
        >
          <View style={styles.permissionContainer}>
            <View
              style={[
                styles.iconContainer,
                { backgroundColor: colors.primary + "20" },
              ]}
            >
              <IconSymbol name="camera.fill" size={64} color={colors.primary} />
            </View>
            <Text style={[styles.permissionTitle, { color: colors.text }]}>
              Camera Access Needed
            </Text>
            <Text
              style={[
                styles.permissionMessage,
                { color: colors.textSecondary },
              ]}
            >
              To scan QR codes for attendance tracking, we need access to your
              camera.
            </Text>
            <TouchableOpacity
              style={[
                styles.permissionButton,
                { backgroundColor: colors.primary },
              ]}
              onPress={requestPermission}
            >
              <Text style={styles.permissionButtonText}>
                Allow Camera Access
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.cancelButton, { borderColor: colors.border }]}
              onPress={onClose}
            >
              <Text style={[styles.cancelButtonText, { color: colors.text }]}>
                Not Now
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.fullScreenContainer}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      <CameraView
        style={styles.camera}
        facing={facing}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{
          barcodeTypes: ["qr"],
        }}
      >
        {/* Overlay */}
        <View style={styles.overlay}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
              <IconSymbol name="chevron.left" size={24} color="white" />
              <Text style={styles.headerButtonText}>Back</Text>
            </TouchableOpacity>

            <Text style={styles.title}>{title}</Text>

            <TouchableOpacity
              style={styles.flipButton}
              onPress={toggleCameraFacing}
            >
              <IconSymbol name="camera.rotate" size={24} color="white" />
              <Text style={styles.headerButtonText}>Flip</Text>
            </TouchableOpacity>
          </View>

          {/* Scanning Area */}
          <View style={styles.scanningArea}>
            <View style={styles.scanningFrame}>
              {/* Corner indicators */}
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />

              {/* Animated scan line */}
              {!scanned && (
                <Animated.View
                  style={[
                    styles.scanLine,
                    { transform: [{ translateY: scanLinePosition }] },
                  ]}
                />
              )}

              {/* Success overlay when scanned */}
              {scanned && (
                <View style={styles.successOverlay}>
                  <View style={styles.successIcon}>
                    <IconSymbol name="checkmark" size={50} color="white" />
                  </View>
                </View>
              )}
            </View>

            {/* Guidance text */}
            <Text style={styles.guidanceText}>
              Align the QR code within the frame
            </Text>
          </View>

          {/* Bottom Actions */}
          <View style={styles.footer}>
            {scanned ? (
              <View style={styles.scanResultContainer}>
                <Text style={styles.scanResultText}>
                  QR Code successfully scanned!
                </Text>
                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={[
                      styles.actionButton,
                      { backgroundColor: "rgba(255,255,255,0.2)" },
                    ]}
                    onPress={resetScanner}
                  >
                    <IconSymbol
                      name="arrow.clockwise"
                      size={20}
                      color="white"
                    />
                    <Text style={styles.actionButtonText}>Scan Again</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.actionButton,
                      { backgroundColor: colors.primary },
                    ]}
                    onPress={onClose}
                  >
                    <IconSymbol
                      name="checkmark.circle"
                      size={20}
                      color="white"
                    />
                    <Text style={styles.actionButtonText}>Done</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <Text style={styles.footerText}>
                Scanning will happen automatically
              </Text>
            )}
          </View>
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  fullScreenContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: width,
    height: height,
    zIndex: 9999,
    backgroundColor: "#000",
  },
  container: {
    flex: 1,
  },
  camera: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  overlay: {
    flex: 1,
    backgroundColor: "transparent",
    justifyContent: "space-between",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 50, 
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  closeButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  title: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
    flex: 1,
  },
  headerButtonText: {
    color: "white",
    fontSize: 14,
    marginLeft: 4,
    fontWeight: "500",
  },
  flipButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  scanningArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  scanningFrame: {
    width: width * 0.75,
    height: width * 0.75,
    position: "relative",
    marginBottom: 40,
  },
  corner: {
    position: "absolute",
    width: 30,
    height: 30,
    borderColor: "#00ff00",
    borderWidth: 0,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 16,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 16,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 16,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 16,
  },
  scanLine: {
    position: "absolute",
    height: 3,
    width: "100%",
    backgroundColor: "#00ff00",
    left: 0,
    shadowColor: "#00ff00",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 2,
  },
  successOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 200, 0, 0.3)",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 20,
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(0, 200, 0, 0.9)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#00ff00",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
  },
  guidanceText: {
    color: "white",
    fontSize: 16,
    textAlign: "center",
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    overflow: "hidden",
    fontWeight: "500",
  },
  footer: {
    padding: 20,
    paddingBottom: 40, // Extra padding for bottom safe area
    backgroundColor: "rgba(0,0,0,0.6)",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  footerText: {
    color: "rgba(255,255,255,0.8)",
    textAlign: "center",
    fontSize: 14,
    fontWeight: "500",
  },
  scanResultContainer: {
    alignItems: "center",
  },
  scanResultText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 16,
    textAlign: "center",
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    minWidth: 130,
    justifyContent: "center",
  },
  actionButtonText: {
    color: "white",
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 6,
  },
  permissionContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },
  permissionTitle: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 12,
    textAlign: "center",
  },
  permissionMessage: {
    fontSize: 16,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 32,
  },
  permissionButton: {
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    marginBottom: 15,
    width: "100%",
    alignItems: "center",
  },
  permissionButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  cancelButton: {
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    borderWidth: 1,
    width: "100%",
    alignItems: "center",
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  message: {
    fontSize: 18,
    textAlign: "center",
    marginTop: 50,
  },
});
