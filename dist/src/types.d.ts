export interface StakeRequest {
    skill: string;
    bond_rtc: number;
    miner_id: string;
}
export interface StakeResponse {
    success: boolean;
    refunded: boolean;
    reason?: string;
    attestation?: string;
    signature?: string;
    verdict?: any;
}
export interface GateResponse {
    success: boolean;
    verdict?: any;
    attestation?: string;
    signature?: string;
    reason?: string;
}
