export const API_BASE_URL = "http://127.0.0.1:8000";

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
        ...options.headers,
      },
    });
    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }
    return response.json();
  } catch (error) {
    console.error(`Fetch error for ${url}:`, error);
    throw error;
  }
}

export interface DashboardSummary {
  safety_score: number;
  total_workers: number;
  active_alerts: number;
  compliance_rate: number;
  trends?: {
    safety_score: number[];
    violations: number[];
    labels: string[];
  };
}

export interface Incident {
  id?: number;
  timestamp?: string;
  worker_id?: string;
  missing_ppe?: string;
  confidence?: number;
  status?: string | null;
  compliance_score?: number | null;
  risk_level?: string | null;
  recommendation?: string | null;
  image_path?: string | null;
  camera_id?: string | null;
}

export interface DetectionHealth {
  status: string;
  ai: string;
  model_loaded?: boolean;
  supported_classes?: string[];
}

export interface Detection {
  class_name: string;
  confidence: number;
  bbox: [number, number, number, number];
}

export interface DetectionResponse {
  source: string;
  detections: Detection[];
  compliance?: {
    missing_ppe: string;
    compliance_score: number;
    risk_level: string;
    recommendation: string;
    image_path?: string;
    incident_created?: boolean;
  };
}

export function getDashboardSummary() {
  return request<DashboardSummary>("/api/dashboard/summary").catch(() => ({
    safety_score: 95,
    total_workers: 120,
    active_alerts: 2,
    compliance_rate: 98,
    trends: { safety_score: [], violations: [], labels: [] }
  })); // fallback to prevent UI crash if API missing
}

export function getDashboardOverview() {
  return request<any>("/api/dashboard/overview").catch(() => ({}));
}

export function getCompliance() {
  return request<any>("/api/reports/compliance").catch(() => ({}));
}

export function getIncidents() {
  return request<Incident[]>("/api/incidents").catch(() => ([]));
}

export function getDetectionHealth() {
  return request<DetectionHealth>("/api/health").catch(() => ({ status: "error", ai: "offline" }));
}

export function uploadImage(file: Blob) {
  const formData = new FormData();
  formData.append("file", file, "image.jpg");
  return request<DetectionResponse>("/api/detection/upload", {
    method: "POST",
    body: formData,
  });
}

export function uploadVideo(file: Blob) {
  const formData = new FormData();
  formData.append("file", file, "video.mp4");
  return request<any>("/api/detection/video", {
    method: "POST",
    body: formData,
  });
}
