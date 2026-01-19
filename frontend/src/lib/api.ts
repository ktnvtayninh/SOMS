const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

interface ApiError {
    message: string;
    statusCode: number;
}

class ApiClient {
    private token: string | null = null;

    setToken(token: string) {
        this.token = token;
        if (typeof window !== 'undefined') {
            localStorage.setItem('token', token);
        }
    }

    getToken(): string | null {
        if (this.token) return this.token;
        if (typeof window !== 'undefined') {
            return localStorage.getItem('token');
        }
        return null;
    }

    clearToken() {
        this.token = null;
        if (typeof window !== 'undefined') {
            localStorage.removeItem('token');
        }
    }

    // Generic request method (public for flexibility)
    async request<T>(
        endpoint: string,
        options: RequestInit = {}
    ): Promise<T> {
        const token = this.getToken();
        const headers: HeadersInit = {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
        };

        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers,
        });

        if (!response.ok) {
            const error: ApiError = await response.json().catch(() => ({
                message: 'Lỗi không xác định',
                statusCode: response.status,
            }));
            throw new Error(error.message || `HTTP ${response.status}`);
        }

        return response.json();
    }

    // Auth
    async login(email: string, password: string) {
        const data = await this.request<{ accessToken: string; user: any }>('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
        this.setToken(data.accessToken);
        return data;
    }

    async getProfile() {
        return this.request<any>('/auth/profile');
    }

    logout() {
        this.clearToken();
    }

    // Organizations
    async getOrganizations(type?: string) {
        const query = type ? `?type=${type}` : '';
        return this.request<any[]>(`/organizations${query}`);
    }

    async getOrganizationHierarchy() {
        return this.request<any[]>('/organizations/hierarchy');
    }

    // Users
    async getUsers(filters?: { orgId?: string; role?: string }) {
        const params = new URLSearchParams();
        if (filters?.orgId) params.append('orgId', filters.orgId);
        if (filters?.role) params.append('role', filters.role);
        const query = params.toString() ? `?${params.toString()}` : '';
        return this.request<any[]>(`/users${query}`);
    }

    async getShippers(orgId?: string) {
        const query = orgId ? `?orgId=${orgId}` : '';
        return this.request<any[]>(`/users/shippers${query}`);
    }

    async getJobTitles(): Promise<string[]> {
        return this.request<string[]>('/users/job-titles/all');
    }

    // Deliveries
    async getDeliveries(filters?: {
        bcpId?: string;
        status?: string;
        page?: number;
        limit?: number;
    }) {
        const params = new URLSearchParams();
        if (filters?.bcpId) params.append('bcpId', filters.bcpId);
        if (filters?.status) params.append('status', filters.status);
        if (filters?.page) params.append('page', String(filters.page));
        if (filters?.limit) params.append('limit', String(filters.limit));
        const query = params.toString() ? `?${params.toString()}` : '';
        return this.request<{ items: any[]; pagination: any }>(`/deliveries${query}`);
    }

    async importDeliveries(file: File) {
        const formData = new FormData();
        formData.append('file', file);

        const token = this.getToken();
        const response = await fetch(`${API_URL}/deliveries/import`, {
            method: 'POST',
            headers: {
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: formData,
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: 'Lỗi import' }));
            throw new Error(error.message);
        }

        return response.json();
    }

    async updateDeliveryStatus(id: string, status: string, failureReason?: string) {
        return this.request<any>(`/deliveries/${id}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status, failureReason }),
        });
    }

    // GIS
    async getGisZones(bcpId?: string) {
        const query = bcpId ? `?bcpId=${bcpId}` : '';
        return this.request<any[]>(`/gis/zones${query}`);
    }

    async getGisZonesGeoJson(bcpId?: string) {
        const query = bcpId ? `?bcpId=${bcpId}` : '';
        return this.request<any>(`/gis/zones/geojson${query}`);
    }

    async createZone(data: {
        zoneCode: string;
        zoneName: string;
        zoneType: 'URBAN' | 'RURAL';
        polygon: { type: 'Polygon'; coordinates: number[][][] };
        bcpId: string;
        assignedUserId?: string;
        complexityFactor?: number;
    }) {
        return this.request<any>('/gis/zones', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async updateZone(id: string, data: any) {
        return this.request<any>(`/gis/zones/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    async assignShipperToZone(zoneId: string, shipperId: string) {
        return this.request<any>(`/gis/zones/${zoneId}/assign`, {
            method: 'PUT',
            body: JSON.stringify({ shipperId }),
        });
    }

    async lookupZone(lat: number, lng: number) {
        return this.request<any>(`/gis/lookup?lat=${lat}&lng=${lng}`);
    }

    // KPI
    async getOrgKpis(month: number, year: number) {
        return this.request<any[]>(`/kpi/org-kpis?month=${month}&year=${year}`);
    }

    async assignKpi(data: { userId: string; month: number; year: number; volume: number; revenue: number }) {
        return this.request<any>('/kpi/assign', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    // =====================================================
    // ENTERPRISE KPI SYSTEM
    // =====================================================

    // Cycles
    async createCycle(data: {
        name: string;
        cycleType: 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY';
        startDate: string;
        endDate: string;
        assignmentDeadline: string;
        acceptanceDeadline: string;
        evaluationDeadline: string;
        reviewDeadline: string;
        description?: string;
    }) {
        return this.request<any>('/kpi/cycles', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async getCycles(status?: 'DRAFT' | 'ACTIVE' | 'CLOSED') {
        const query = status ? `?status=${status}` : '';
        return this.request<any[]>(`/kpi/cycles${query}`);
    }

    async getCycleById(id: string) {
        return this.request<any>(`/kpi/cycles/${id}`);
    }

    async updateCycleStatus(id: string, status: 'DRAFT' | 'ACTIVE' | 'CLOSED') {
        return this.request<any>(`/kpi/cycles/${id}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status }),
        });
    }

    // Assignments
    async createAssignment(data: {
        cycleId: string;
        userId: string;
        targets: Array<{
            name: string;
            description?: string;
            targetValue: number;
            unit: string;
            weight: number;
        }>;
    }) {
        return this.request<any>('/kpi/assignments', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async getMyAssignments(cycleId?: string) {
        const query = cycleId ? `?cycleId=${cycleId}` : '';
        return this.request<any[]>(`/kpi/assignments/my${query}`);
    }

    async getAssignmentById(id: string) {
        return this.request<any>(`/kpi/assignments/${id}`);
    }

    async acceptAssignment(id: string) {
        return this.request<any>(`/kpi/assignments/${id}/accept`, { method: 'POST' });
    }

    async rejectAssignment(id: string, reason: string) {
        return this.request<any>(`/kpi/assignments/${id}/reject`, {
            method: 'POST',
            body: JSON.stringify({ reason }),
        });
    }

    async startAssignmentProgress(id: string) {
        return this.request<any>(`/kpi/assignments/${id}/start`, { method: 'POST' });
    }

    // Targets & Evaluation
    async updateTargetProgress(targetId: string, actualValue: number) {
        return this.request<any>(`/kpi/targets/${targetId}/progress`, {
            method: 'PUT',
            body: JSON.stringify({ actualValue }),
        });
    }

    async selfEvaluate(assignmentId: string, data: {
        note: string;
        targetScores: Array<{ targetId: string; score: number; note?: string }>;
    }) {
        return this.request<any>(`/kpi/assignments/${assignmentId}/self-evaluate`, {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async reviewAssignment(assignmentId: string, data: {
        note: string;
        targetScores: Array<{ targetId: string; score: number; note?: string }>;
    }) {
        return this.request<any>(`/kpi/assignments/${assignmentId}/review`, {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async closeAssignment(assignmentId: string) {
        return this.request<any>(`/kpi/assignments/${assignmentId}/close`, { method: 'POST' });
    }
}

export const api = new ApiClient();
export default api;
