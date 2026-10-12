export type DataStatus = 'available' | 'unavailable' | 'permission_denied' | 'unsupported' | 'error';

export interface ApiResponse<T> {
  data: T | null;
  status: DataStatus;
  source: string;
  last_updated: string;
  error: string | null;
}

export interface HealthResponse {
  status: string;
  hostname: string;
  is_elevated_admin: boolean;
  platform: string;
  timestamp: string;
}

// Overview models
export interface OverviewAlert {
  level: string;
  category: string;
  title: string;
  description: string;
}

export interface OverviewData {
  hostname: string;
  os_name: string;
  os_version: string;
  uptime_formatted: string;
  cpu_percent: number;
  memory_percent: number;
  primary_disk_percent?: number | null;
  battery_percent?: number | null;
  battery_plugged?: boolean | null;
  active_adapter_name?: string | null;
  local_ipv4?: string | null;
  is_wifi_connected: boolean;
  wifi_ssid?: string | null;
  is_internet_reachable: boolean;
  antivirus_name?: string | null;
  antivirus_active: boolean;
  firewall_all_enabled: boolean;
  security_badge: string;
  security_label: string;
  alerts: OverviewAlert[];
}

// System metrics models
export interface CpuMetrics {
  overall_percent: number;
  per_cpu_percent: number[];
  logical_cores: number;
  physical_cores?: number | null;
  frequency_current_mhz?: number | null;
  frequency_min_mhz?: number | null;
  frequency_max_mhz?: number | null;
}

export interface MemoryMetrics {
  total_bytes: number;
  used_bytes: number;
  available_bytes: number;
  free_bytes: number;
  percent: number;
  swap_total_bytes: number;
  swap_used_bytes: number;
  swap_percent: number;
}

export interface DiskPartitionMetrics {
  device: string;
  mountpoint: string;
  fstype: string;
  total_bytes?: number | null;
  used_bytes?: number | null;
  free_bytes?: number | null;
  percent?: number | null;
  accessible: boolean;
  error?: string | null;
}

export interface BatteryMetrics {
  has_battery: boolean;
  percent?: number | null;
  power_plugged?: boolean | null;
  secs_left?: number | null;
  status_text?: string | null;
}

export interface SystemMetricsData {
  cpu: CpuMetrics;
  memory: MemoryMetrics;
  disks: DiskPartitionMetrics[];
  battery: BatteryMetrics;
  uptime_seconds: number;
  uptime_formatted: string;
  boot_time_utc: string;
  hostname: string;
  os_name: string;
  os_version: string;
  architecture: string;
}

// Network models
export interface AdapterInfo {
  name: string;
  description: string;
  status: string;
  mac_address?: string | null;
  link_speed?: string | null;
  is_wifi: boolean;
  is_active: boolean;
}

export interface WiFiDetails {
  is_available: boolean;
  is_connected: boolean;
  adapter_name?: string | null;
  ssid?: string | null;
  bssid?: string | null;
  state?: string | null;
  radio_type?: string | null;
  authentication?: string | null;
  cipher?: string | null;
  signal_percent?: number | null;
  channel?: number | null;
  receive_rate_mbps?: number | null;
  transmit_rate_mbps?: number | null;
}

export interface IPConfigDetails {
  interface_alias: string;
  ipv4_address?: string | null;
  ipv6_address?: string | null;
  default_gateway?: string | null;
  dns_servers: string[];
}

export interface InternetReachability {
  is_reachable: boolean;
  target_probed: string;
  latency_ms?: number | null;
  probe_timestamp: string;
  note: string;
}

export interface NetworkData {
  active_adapter_name?: string | null;
  active_mac_address?: string | null;
  local_ipv4?: string | null;
  local_ipv6?: string | null;
  default_gateway?: string | null;
  dns_servers: string[];
  is_wifi_connected: boolean;
  wifi_details: WiFiDetails;
  internet_reachability: InternetReachability;
  adapters: AdapterInfo[];
  ip_configurations: IPConfigDetails[];
}

// Process models
export interface ProcessItem {
  pid: number;
  name: string;
  username?: string | null;
  cpu_percent: number;
  memory_percent: number;
  memory_bytes?: number | null;
  status: string;
  created_at?: string | null;
}

export interface ProcessListData {
  total_count: number;
  returned_count: number;
  sort_by: string;
  order: string;
  processes: ProcessItem[];
  access_restricted_count: number;
}

// Security models
export interface AntivirusProductInfo {
  display_name: string;
  instance_guid?: string | null;
  product_state_raw?: number | null;
  is_active: boolean;
  is_up_to_date: boolean;
  exe_path?: string | null;
}

export interface DefenderDetails {
  is_available: boolean;
  antivirus_enabled?: boolean | null;
  realtime_protection_enabled?: boolean | null;
  ioav_protection_enabled?: boolean | null;
  antispyware_enabled?: boolean | null;
  behavior_monitor_enabled?: boolean | null;
  nis_signature_version?: string | null;
  av_signature_version?: string | null;
  signature_last_updated?: string | null;
  quick_scan_start?: string | null;
  quick_scan_end?: string | null;
  full_scan_start?: string | null;
  full_scan_end?: string | null;
  service_notes?: string | null;
}

export interface FirewallProfileInfo {
  name: string;
  enabled: boolean;
  default_inbound_action: string;
  default_outbound_action: string;
}

export interface WindowsHotfix {
  hotfix_id: string;
  description?: string | null;
  installed_on?: string | null;
}

export interface WindowsUpdateInfo {
  service_status: string;
  service_start_type?: string | null;
  recent_hotfixes: WindowsHotfix[];
}

export interface SecurityAssessment {
  status_label: string;
  badge_variant: string;
  is_antivirus_active: boolean;
  is_firewall_complete: boolean;
  observations: string[];
}

export interface SecurityStatusData {
  antivirus_products: AntivirusProductInfo[];
  defender: DefenderDetails;
  firewall_profiles: FirewallProfileInfo[];
  windows_update: WindowsUpdateInfo;
  assessment: SecurityAssessment;
}

// IANT Multi-Lab Infrastructure Models
export interface LabDevice {
  id: string;
  lab_id: string;
  name: string;
  ip: string;
  mac: string;
  switch_port: number;
  processor: string;
  ram: string;
  storage: string;
  os: string;
  security: string;
  is_online: number;
  is_host_machine: number;
  last_seen: string | null;
  notes: string | null;
}

export interface LabSwitch {
  id: string;
  name: string;
  model: string;
  total_ports: number;
  active_ports: number;
  speed: string;
  ip: string | null;
  mac: string | null;
  subnet: string | null;
  status: 'online' | 'offline';
}

export interface LabItem {
  id: string;
  name: string;
  description: string;
  is_offline: boolean;
  switch_name: string;
  switch_model: string;
  switch_ports: number;
  switch_speed: string;
  switch_ip: string | null;
  switch_mac: string | null;
  subnet: string;
  pc_count: number;
  online_count: number;
  offline_count: number;
  devices: LabDevice[];
}

export interface LabSummaryResponse {
  status: string;
  architect_title: string;
  infrastructure_name: string;
  total_labs: number;
  total_workstations: number;
  total_online: number;
  total_offline: number;
  labs: LabItem[];
}

export interface ScanResult {
  status: string;
  subnet: string;
  local_host_ip: string;
  scanned_devices_count: number;
  online_count: number;
  offline_count: number;
  scan_duration_ms: number;
  arp_active_ips: string[];
  timestamp: string;
}

export interface TopologyGateway {
  id: string;
  name: string;
  type: string;
  ip: string;
  mac: string;
  model: string;
  status: string;
}

export interface TopologyBranch {
  lab_id: string;
  lab_name: string;
  is_offline_lab: boolean;
  switch: LabSwitch;
  connected_pcs: LabDevice[];
}

export interface TopologyResponse {
  status: string;
  architect_title: string;
  gateway: TopologyGateway;
  branches: TopologyBranch[];
}

// ─── Phase 3: Network Audit & Inventory Types ───
export interface AuditDevice {
  id: string;
  name: string;
  category: 'pc' | 'router' | 'switch' | 'printer' | 'nvr';
  category_label: string;
  brand: string;
  model: string;
  lab_id: string;
  location: string;
  connection_type: 'wired' | 'wireless' | 'both' | 'airgap';
  ip: string;
  mac: string;
  is_online: number;
  status: 'online' | 'offline';
  last_seen: string | null;
  switch_port: number;
  switch_name: string;
  processor: string;
  ram: string;
  storage: string;
  os: string;
  security: string;
  notes: string | null;
  is_infrastructure: boolean;
  company?: string;
  hdd?: string;
  ssd?: string;
  mouse?: string;
  monitor?: string;
  keyboard?: string;
  report_status?: string;
  sys_no?: number;
}

export interface AuditSummary {
  total_devices: number;
  total_routers: number;
  total_switches: number;
  total_pcs: number;
  total_wired: number;
  total_wireless: number;
  total_online: number;
  total_offline: number;
}

export interface DiscoveredRouterHost {
  ip: string;
  mac: string;
  type: string;
  is_matched?: boolean;
  matched_device_name?: string;
}

export interface AuditMeta {
  audited_by: string;
  month: string;
  owner_signature: string;
  institution: string;
  report_title: string;
}

export interface AuditResponse {
  status: string;
  title: string;
  audit_meta?: AuditMeta;
  summary: AuditSummary;
  discovered_router_hosts: DiscoveredRouterHost[];
  devices: AuditDevice[];
  timestamp: string;
}

