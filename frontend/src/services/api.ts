import type {
  ApiResponse,
  HealthResponse,
  OverviewData,
  SystemMetricsData,
  NetworkData,
  ProcessListData,
  SecurityStatusData,
  LabSummaryResponse,
  LabItem,
  LabDevice,
  ScanResult,
  TopologyResponse,
  AuditResponse,
} from '../types';

const API_BASE = '/api';

export const api = {
  // Host Laptop Telemetry
  getHealth: async (): Promise<HealthResponse> => {
    const res = await fetch(`${API_BASE}/health`);
    if (!res.ok) throw new Error(`HTTP ${res.status}: Health check failed`);
    return await res.json();
  },

  getOverview: async (): Promise<ApiResponse<OverviewData>> => {
    const res = await fetch(`${API_BASE}/overview`);
    if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to fetch overview`);
    return await res.json();
  },

  getSystemMetrics: async (): Promise<ApiResponse<SystemMetricsData>> => {
    const res = await fetch(`${API_BASE}/system`);
    if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to fetch system metrics`);
    return await res.json();
  },

  getNetworkStatus: async (): Promise<ApiResponse<NetworkData>> => {
    const res = await fetch(`${API_BASE}/network`);
    if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to fetch network status`);
    return await res.json();
  },

  getProcesses: async (
    sortBy = 'cpu_percent',
    order = 'desc',
    search = '',
    limit = 100
  ): Promise<ApiResponse<ProcessListData>> => {
    const params = new URLSearchParams({
      sort_by: sortBy,
      order,
      limit: limit.toString(),
    });
    if (search) params.append('search', search);

    const res = await fetch(`${API_BASE}/processes?${params.toString()}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to fetch processes`);
    return await res.json();
  },

  getSecurityStatus: async (): Promise<ApiResponse<SecurityStatusData>> => {
    const res = await fetch(`${API_BASE}/security`);
    if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to fetch security status`);
    return await res.json();
  },

  // IANT Multi-Lab Infrastructure
  getLabs: async (): Promise<LabSummaryResponse> => {
    const res = await fetch(`${API_BASE}/labs`);
    if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to fetch labs`);
    return await res.json();
  },

  getLabDetail: async (labId: string): Promise<{ status: string; lab: LabItem }> => {
    const res = await fetch(`${API_BASE}/labs/${labId}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to fetch lab detail`);
    return await res.json();
  },

  getDevices: async (
    labId?: string,
    status?: string,
    search?: string
  ): Promise<{ status: string; total: number; devices: LabDevice[] }> => {
    const params = new URLSearchParams();
    if (labId) params.append('lab_id', labId);
    if (status) params.append('status', status);
    if (search) params.append('search', search);
    const res = await fetch(`${API_BASE}/devices?${params.toString()}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to fetch devices`);
    return await res.json();
  },

  triggerScan: async (): Promise<{ status: string; scan: ScanResult }> => {
    const res = await fetch(`${API_BASE}/scan`, { method: 'POST' });
    if (!res.ok) throw new Error(`HTTP ${res.status}: Scan failed`);
    return await res.json();
  },

  setOnlineAll: async (): Promise<{ status: string; message: string }> => {
    const res = await fetch(`${API_BASE}/devices/set-online-all`, { method: 'POST' });
    if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to set online`);
    return await res.json();
  },

  addManualDevice: async (deviceData: Partial<LabDevice>): Promise<{ status: string; message: string }> => {
    const res = await fetch(`${API_BASE}/devices/manual`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(deviceData),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to save manual device`);
    return await res.json();
  },

  getTopology: async (): Promise<TopologyResponse> => {
    const res = await fetch(`${API_BASE}/topology`);
    if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to fetch topology`);
    return await res.json();
  },

  // Phase 3: Network Audit & Inventory
  getAuditReport: async (): Promise<AuditResponse> => {
    const res = await fetch(`${API_BASE}/audit`);
    if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to fetch audit report`);
    return await res.json();
  },

  updateDeviceNetwork: async (deviceId: string, ip: string, mac: string): Promise<{ status: string; message: string }> => {
    const res = await fetch(`${API_BASE}/devices/${deviceId}/network`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ip, mac }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to update device network`);
    return await res.json();
  },

  batchUpdateNetwork: async (updates: { id: string; ip: string; mac: string }[]): Promise<{ status: string; updated_count: number }> => {
    const res = await fetch(`${API_BASE}/devices/batch-network`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ updates }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to batch update network`);
    return await res.json();
  },
};
