import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Part {
    id: string;
    isOnSale: boolean;
    name: string;
    isNewArrival: boolean;
    partType: PartType;
    description: string;
    compatibleMakes: Array<string>;
    laborCostEstimate: number;
    imageKey: string;
    category: Category;
    installTimeHours: number;
    salePrice?: number;
    price: number;
}
export interface CarProfile {
    vin: string;
    model: string;
    make: string;
    color: string;
    trim: string;
    year: bigint;
    engine: string;
}
export type Time = bigint;
export interface ServiceBooking {
    id: bigint;
    status: BookingStatus;
    createdAt: Time;
    user: Principal;
    totalLaborEstimate: number;
    cartSnapshot: Array<CartItem>;
    totalPartsPrice: number;
    pickupAddress: string;
    estimatedDays: bigint;
}
export interface CartItem {
    quantity: bigint;
    partId: string;
}
export interface UserProfile {
    name: string;
}
export enum BookingStatus {
    cancelled = "cancelled",
    pending = "pending",
    completed = "completed",
    confirmed = "confirmed",
    inProgress = "inProgress"
}
export enum Category {
    brakes = "brakes",
    interior = "interior",
    other = "other",
    exhaust = "exhaust",
    lighting = "lighting",
    suspension = "suspension",
    wheels = "wheels",
    bumper = "bumper",
    engine = "engine"
}
export enum PartType {
    upgrade = "upgrade",
    replacement = "replacement"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addToCart(cartItem: CartItem): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    calculateEstimatedDays(): Promise<bigint>;
    calculateTotalInstallTime(): Promise<number>;
    calculateTotalLaborEstimate(): Promise<number>;
    calculateTotalPrice(): Promise<number>;
    cancelBooking(bookingId: bigint): Promise<void>;
    createServiceBooking(pickupAddress: string): Promise<bigint>;
    getAllParts(): Promise<Array<Part>>;
    getBookingById(bookingId: bigint): Promise<ServiceBooking>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCarProfile(vin: string): Promise<CarProfile>;
    getCart(): Promise<Array<CartItem>>;
    getUserBookings(): Promise<Array<ServiceBooking>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    removeFromCart(partId: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchPartsByCategory(category: Category): Promise<Array<Part>>;
    searchPartsByType(partType: PartType): Promise<Array<Part>>;
}
