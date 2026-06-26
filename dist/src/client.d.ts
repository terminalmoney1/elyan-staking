import { StakeResponse } from './types.js';
export interface StakingClientConfig {
    nodeUrl?: string;
    apiKey?: string;
    gatePubkey?: string;
    minerId: string;
}
export declare class StakingClient {
    private nodeUrl;
    private apiKey;
    private gatePubkey;
    private minerId;
    constructor(config: StakingClientConfig);
    stake(skill: string, bondRtc: number): Promise<StakeResponse>;
    getBalance(): Promise<number>;
    private callGate;
    private getHeaders;
}
