# Connect HR Mobile App

A modern React Native mobile application for HR management, built with Expo and TypeScript. This app provides attendance tracking via QR code scanning, payslip management, and leave request functionality.

## Features

### 🎯 Core Functionality
- **QR Code Attendance Tracking**: Scan QR codes to check in/out with location tracking
- **Dashboard**: Real-time earnings and attendance overview
- **Payslips**: View and download monthly payslips
- **Leave Management**: Apply for leave and track leave balance

### 🎨 Design
- **Modern UI**: Clean, fresh design with Connect HR branding
- **Dark/Light Mode**: Automatic theme switching
- **Responsive**: Optimized for both phones and tablets
- **Brand Colors**: Primary (#483a8e) and Secondary (#cd3d56)

### 🔧 Technical Features
- **TypeScript**: Full type safety
- **Expo Router**: File-based navigation
- **API Integration**: Laravel Sanctum authentication ready
- **Camera Integration**: QR code scanning with permissions
- **Real-time Updates**: Pull-to-refresh functionality

## Tech Stack

- **Framework**: React Native with Expo
- **Language**: TypeScript
- **Navigation**: Expo Router
- **Camera**: Expo Camera for QR scanning
- **Styling**: React Native StyleSheet
- **State Management**: React Hooks
- **API**: Fetch with Laravel Sanctum integration

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Expo CLI (`npm install -g @expo/cli`)
- iOS Simulator (for iOS development)
- Android Studio (for Android development)

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd connecthr
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Run on device/simulator**
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Scan QR code with Expo Go app for physical device

## Project Structure

```
connecthr/
├── app/                    # App screens and navigation
│   ├── (tabs)/           # Tab navigation screens
│   │   ├── index.tsx     # Dashboard
│   │   ├── attendance.tsx # QR scanner & attendance
│   │   ├── payslips.tsx  # Payslip management
│   │   └── leave.tsx     # Leave management
│   └── _layout.tsx       # Root layout
├── components/           # Reusable components
│   ├── QRScanner.tsx     # QR code scanner
│   └── ui/              # UI components
├── services/            # API services
│   └── api.ts          # Laravel backend integration
├── constants/           # App constants
│   └── Colors.ts       # Theme colors
└── hooks/              # Custom hooks
    └── useColorScheme.ts
```

## API Integration

The app is designed to work with a Laravel backend using Sanctum authentication. Update the API base URL in `services/api.ts`:

```typescript
const API_BASE_URL = 'https://your-laravel-backend.com/api';
```

### Required Laravel Endpoints

The app expects these API endpoints:

- `POST /auth/login` - User authentication
- `GET /dashboard/summary` - Dashboard data
- `POST /attendance/check-in` - Check in with QR code
- `POST /attendance/check-out` - Check out with QR code
- `GET /payslips` - Fetch payslips
- `GET /leave/balance` - Leave balance
- `GET /leave/requests` - Leave requests
- `POST /leave/requests` - Submit leave request

## Configuration

### Environment Variables
Create a `.env` file in the root directory:

```env
EXPO_PUBLIC_API_URL=https://your-laravel-backend.com/api
```

### App Configuration
Update `app.json` for:
- App name and bundle identifiers
- Icon and splash screen
- Permissions (camera, etc.)

## Development

### Adding New Features
1. Create new screens in `app/(tabs)/`
2. Add API methods in `services/api.ts`
3. Update navigation in `app/(tabs)/_layout.tsx`
4. Add types in `services/api.ts`

### Styling
- Use the color scheme from `constants/Colors.ts`
- Follow the existing component patterns
- Maintain consistency with Connect HR branding

### Testing
- Test on both iOS and Android
- Test QR scanning functionality
- Verify API integration
- Test offline scenarios

## Building for Production

### iOS
```bash
expo build:ios
```

### Android
```bash
expo build:android
```

### Web
```bash
expo build:web
```

## Deployment

1. **Expo Application Services (EAS)**
   ```bash
   npm install -g @expo/eas-cli
   eas build --platform all
   ```

2. **App Store/Play Store**
   - Follow Expo's submission guidelines
   - Update app metadata
   - Test on physical devices

## Troubleshooting

### Common Issues

1. **Camera Permission Denied**
   - Check device settings
   - Verify camera permissions in app.json

2. **API Connection Failed**
   - Verify API URL in services/api.ts
   - Check network connectivity
   - Ensure Laravel backend is running

3. **QR Scanner Not Working**
   - Test on physical device (simulators may have issues)
   - Check camera permissions
   - Verify QR code format

### Debug Mode
Enable debug mode in `app/_layout.tsx`:
```typescript
// Add console.log statements for debugging
console.log('Debug info:', data);
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

---

**Connect HR** - Modern HR Management Made Simple