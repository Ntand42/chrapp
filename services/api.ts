// API Service for Connect HR
// This service handles all communication with the Laravel backend

const API_BASE_URL = 'http://localhost:8000/api'; // Replace with your actual backend URL

interface ApiResponse<T> {
    data: T;
    message?: string;
    status: 'success' | 'error';
}

interface AttendanceRecord {
    id: string;
    company_id: string;
    user_id: string;
    program_id: string;
    schedule_id?: string;
    attendance_date: string;
    check_in_time?: string;
    check_out_time?: string;
    break_start_time?: string;
    break_end_time?: string;
    hours_attended: number;
    break_duration: number;
    overtime_hours: number;
    check_in_qr_code?: string;
    check_out_qr_code?: string;
    check_in_latitude?: number;
    check_in_longitude?: number;
    check_out_latitude?: number;
    check_out_longitude?: number;
    check_in_location_name?: string;
    check_out_location_name?: string;
    check_in_device_id?: string;
    check_out_device_id?: string;
    check_in_ip_address?: string;
    check_out_ip_address?: string;
    status: 'present' | 'late' | 'absent' | 'excused' | 'on_leave' | 'sick' | 'half_day' | 'pending_approval';
    attendance_type: 'regular' | 'makeup' | 'overtime' | 'weekend' | 'holiday';
    is_validated: boolean;
    has_anomaly: boolean;
    requires_approval: boolean;
    is_payable: boolean;
    daily_rate_applied?: number;
    calculated_pay: number;
    is_partial_day: boolean;
    partial_day_percentage: number;
    notes?: string;
    exception_reason?: string;
    anomaly_details?: any;
    weather_condition?: string;
    transport_issue: boolean;
    venue_issue: boolean;
    validated_by?: string;
    validated_at?: string;
    validation_notes?: string;
    approved_by?: string;
    approved_at?: string;
    approval_notes?: string;
    created_at: string;
    updated_at: string;
    processed_for_payroll_at?: string;
}

interface Payslip {
    id: string;
    user_id: string;
    month: number;
    year: number;
    gross_pay: number;
    deductions: number;
    net_pay: number;
    status: 'paid' | 'pending' | 'processing';
    download_url?: string;
    created_at: string;
    updated_at: string;
}

interface LeaveRequest {
    id: string;
    user_id: string;
    type: 'annual' | 'sick' | 'personal' | 'emergency';
    start_date: string;
    end_date: string;
    days: number;
    reason: string;
    status: 'pending' | 'approved' | 'rejected';
    submitted_at: string;
    approved_by?: string;
    approved_at?: string;
    rejection_reason?: string;
    created_at: string;
    updated_at: string;
}

interface DashboardSummary {
    today_hours: number;
    week_hours: number;
    month_hours: number;
    today_earnings: number;
    week_earnings: number;
    month_earnings: number;
    attendance_rate: number;
    days_attended: number;
    total_days: number;
}

interface LeaveBalance {
    annual: number;
    sick: number;
    personal: number;
    emergency: number;
}

class ApiService {
    private token: string | null = null;

    constructor() {
        // Initialize with stored token if available
        this.token = this.getStoredToken();
    }

    private getStoredToken(): string | null {
        // TODO: Implement secure token storage (AsyncStorage, SecureStore, etc.)
        return null;
    }

    private setStoredToken(token: string): void {
        // TODO: Implement secure token storage
        this.token = token;
    }

    private async makeRequest<T>(
        endpoint: string,
        options: RequestInit = {}
    ): Promise<ApiResponse<T>> {
        const url = `${API_BASE_URL}${endpoint}`;

        const headers: HeadersInit = {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            ...options.headers,
        };

        if (this.token) {
            headers.Authorization = `Bearer ${this.token}`;
        }

        try {
            const response = await fetch(url, {
                ...options,
                headers,
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            return data;
        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    }

    // Authentication methods
    async login(email: string, password: string): Promise<ApiResponse<{ token: string; user: any }>> {
        const response = await this.makeRequest<{ token: string; user: any }>('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });

        if (response.status === 'success' && response.data.token) {
            this.setStoredToken(response.data.token);
        }

        return response;
    }

    async logout(): Promise<void> {
        try {
            await this.makeRequest('/auth/logout', { method: 'POST' });
        } finally {
            this.token = null;
            // TODO: Clear stored token
        }
    }

    // Attendance methods
    async checkIn(qrCode: string, location?: { latitude: number; longitude: number }): Promise<ApiResponse<AttendanceRecord>> {
        return this.makeRequest<AttendanceRecord>('/attendance/check-in', {
            method: 'POST',
            body: JSON.stringify({
                qr_code: qrCode,
                latitude: location?.latitude,
                longitude: location?.longitude,
                device_id: 'mobile-app', // TODO: Get actual device ID
                ip_address: 'mobile', // TODO: Get actual IP if needed
            }),
        });
    }

    async checkOut(qrCode: string, location?: { latitude: number; longitude: number }): Promise<ApiResponse<AttendanceRecord>> {
        return this.makeRequest<AttendanceRecord>('/attendance/check-out', {
            method: 'POST',
            body: JSON.stringify({
                qr_code: qrCode,
                latitude: location?.latitude,
                longitude: location?.longitude,
                device_id: 'mobile-app', // TODO: Get actual device ID
                ip_address: 'mobile', // TODO: Get actual IP if needed
            }),
        });
    }

    async getTodayAttendance(): Promise<ApiResponse<AttendanceRecord | null>> {
        return this.makeRequest<AttendanceRecord | null>('/attendance/today');
    }

    async getAttendanceHistory(startDate: string, endDate: string): Promise<ApiResponse<AttendanceRecord[]>> {
        return this.makeRequest<AttendanceRecord[]>(`/attendance/history?start_date=${startDate}&end_date=${endDate}`);
    }

    // Dashboard methods
    async getDashboardSummary(): Promise<ApiResponse<DashboardSummary>> {
        return this.makeRequest<DashboardSummary>('/dashboard/summary');
    }

    // Payslips methods
    async getPayslips(): Promise<ApiResponse<Payslip[]>> {
        return this.makeRequest<Payslip[]>('/payslips');
    }

    async getPayslip(id: string): Promise<ApiResponse<Payslip>> {
        return this.makeRequest<Payslip>(`/payslips/${id}`);
    }

    async downloadPayslip(id: string): Promise<ApiResponse<{ download_url: string }>> {
        return this.makeRequest<{ download_url: string }>(`/payslips/${id}/download`);
    }

    // Leave management methods
    async getLeaveBalance(): Promise<ApiResponse<LeaveBalance>> {
        return this.makeRequest<LeaveBalance>('/leave/balance');
    }

    async getLeaveRequests(): Promise<ApiResponse<LeaveRequest[]>> {
        return this.makeRequest<LeaveRequest[]>('/leave/requests');
    }

    async submitLeaveRequest(request: {
        type: LeaveRequest['type'];
        start_date: string;
        end_date: string;
        reason: string;
    }): Promise<ApiResponse<LeaveRequest>> {
        return this.makeRequest<LeaveRequest>('/leave/requests', {
            method: 'POST',
            body: JSON.stringify(request),
        });
    }

    async cancelLeaveRequest(id: string): Promise<ApiResponse<void>> {
        return this.makeRequest<void>(`/leave/requests/${id}/cancel`, {
            method: 'POST',
        });
    }

    // QR Code methods
    async validateQRCode(qrCode: string): Promise<ApiResponse<{ valid: boolean; type: 'check-in' | 'check-out'; location?: any }>> {
        return this.makeRequest<{ valid: boolean; type: 'check-in' | 'check-out'; location?: any }>('/qr/validate', {
            method: 'POST',
            body: JSON.stringify({ qr_code: qrCode }),
        });
    }
}

// Export singleton instance
export const apiService = new ApiService();

// Export types for use in components
export type {
    ApiResponse, AttendanceRecord, DashboardSummary,
    LeaveBalance, LeaveRequest, Payslip
};

