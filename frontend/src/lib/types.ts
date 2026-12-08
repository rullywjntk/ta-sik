export type Role = 'admin' | 'manager' | 'employee';

export interface SessionUser {
    id: number;
    username: string; 
    role: Role;
}

export interface Ref {
    id: number;
    name: string;
}

export interface Employee {
    id: number;
    nik: string;
    name: string;
    email: string | null;
    phoneNumber: string | null;
    joinDate: string | null;
    isActive: boolean;
    department: Ref | null;
    position: Ref | null;
}