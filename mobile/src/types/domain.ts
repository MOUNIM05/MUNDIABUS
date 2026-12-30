export type Role = 'STUDENT' | 'ADMIN';
export interface User { id: number; email: string; full_name: string; role: Role; student_number: string | null; program: string; line_id: number | null }
export interface Stop { id: number; name: string; line_id: number; position: number; latitude: number; longitude: number }
export interface Schedule { id: number; line_id: number; bus_id: number; departure: string; arrival: string; days: number[]; direction: 'OUTBOUND' | 'RETURN'; departure_at?: string; arrival_at?: string }
export interface Line { id: number; code: string; name: string; terminus: string; status: 'ACTIVE' | 'DRAFT'; stop_count: number; favorite: boolean; bus_id: number | null; next_schedule: Schedule | null; stops?: Stop[]; buses?: BusOccupancy[] }
export interface BusOccupancy { id: number; code: string; capacity: number; passengers: number | null }
export interface Bus { id: number; code: string; plate: string; capacity: number; passengers?: number | null; status: 'AVAILABLE' | 'MAINTENANCE'; line_id: number | null }
export interface Complaint { id: number; reference: string; user_id: number; line_id: number | null; category: string; incident_date: string; subject: string; description: string; status: 'NEW' | 'IN_PROGRESS' | 'RESOLVED'; response: string | null; responded_at: string | null; student_name?: string; created_at: string }
export interface Announcement { id: number; title: string; message: string; line_id: number | null; level: 'INFO' | 'IMPORTANT'; status: 'DRAFT' | 'PUBLISHED'; published_at: string | null }
export interface Notification { id: number; title: string; message: string; read: boolean; announcement_id: number | null; complaint_id: number | null; created_at: string }
export interface Simulation { id?: number; active: boolean; progress: number; line_id: number; bus_id?: number; next_stop: string | null; eta_seconds: number | null; simulated: true; finished?: boolean }
export interface Dashboard { active_lines: number; stops: number; available_buses: number; maintenance_buses: number; schedules: number; open_complaints: number }
