import { canonicalStringify, verifySignature, verifyAttestation } from './verify.js';
export class StakingClient {
    constructor(config) {
        this.nodeUrl = config.nodeUrl || 'https://50.28.86.131';
        this.apiKey = config.apiKey;
        this.gatePubkey = config.gatePubkey;
        this.minerId = config.minerId;
    }
    // ---- stake ----
    async stake(skill, bondRtc) {
        const request = {
            skill,
            bond_rtc: bondRtc,
            miner_id: this.minerId
        };
        const balance = await this.getBalance();
        if (balance < bondRtc) {
            return {
                success: false,
                refunded: true,
                reason: `Insufficient balance: ${balance} RTC (need ${bondRtc})`
            };
        }
        try {
            const gateResponse = await this.callGate(request);
            if (gateResponse.success) {
                if (this.gatePubkey && gateResponse.signature) {
                    const message = canonicalStringify(gateResponse.verdict || request);
                    const signatureBytes = new Uint8Array(Buffer.from(gateResponse.signature, 'hex'));
                    const pubkeyBytes = new Uint8Array(Buffer.from(this.gatePubkey, 'hex'));
                    const valid = await verifySignature(new Uint8Array(Buffer.from(message)), signatureBytes, pubkeyBytes);
                    if (!valid) {
                        return {
                            success: false,
                            refunded: true,
                            reason: 'Signature verification failed'
                        };
                    }
                }
                if (gateResponse.attestation) {
                    const valid = await verifyAttestation(gateResponse.attestation, this.nodeUrl);
                    if (!valid) {
                        return {
                            success: false,
                            refunded: true,
                            reason: 'Attestation verification failed'
                        };
                    }
                }
                return {
                    success: true,
                    refunded: false,
                    attestation: gateResponse.attestation,
                    reason: `✅ Staked ${bondRtc} RTC for skill '${skill}'`
                };
            }
            else {
                return {
                    success: false,
                    refunded: true,
                    reason: gateResponse.reason || 'Gate denied'
                };
            }
        }
        catch (error) {
            return {
                success: false,
                refunded: true,
                reason: `Gate unavailable: ${error}`
            };
        }
    }
    // ---- getBalance ----
    async getBalance() {
        try {
            const response = await fetch(`${this.nodeUrl}/wallet/balance?miner_id=${this.minerId}`, { headers: this.getHeaders() });
            if (!response.ok)
                return 0;
            const data = await response.json();
            return data.amount_rtc || 0;
        }
        catch {
            return 0;
        }
    }
    // ---- submit ----
    async submit(skill, bondRtc) {
        const request = { skill, bond_rtc: bondRtc, miner_id: this.minerId };
        const body = canonicalStringify(request);
        const response = await fetch(`${this.nodeUrl}/skill/gate`, {
            method: 'POST',
            headers: this.getHeaders(),
            body
        });
        if (!response.ok)
            throw new Error(`Submit failed: ${response.status}`);
        const data = await response.json();
        return data.tx_id || data.id || 'pending';
    }
    // ---- poll ----
    async poll(txId) {
        const response = await fetch(`${this.nodeUrl}/transaction/${txId}`);
        if (!response.ok)
            throw new Error(`Poll failed: ${response.status}`);
        const data = await response.json();
        return {
            success: data.success || false,
            refunded: data.refunded || false,
            reason: data.reason,
            attestation: data.attestation
        };
    }
    // ---- verify (wrapper for attestation) ----
    async verify(attestation) {
        return verifyAttestation(attestation, this.nodeUrl);
    }
    // ---- internal helpers ----
    async callGate(request) {
        const body = canonicalStringify(request);
        const response = await fetch(`${this.nodeUrl}/skill/gate?skill=${encodeURIComponent(request.skill)}&bond=${request.bond_rtc}`, {
            method: 'POST',
            headers: this.getHeaders(),
            body: body
        });
        if (!response.ok) {
            return {
                success: false,
                reason: `${response.status} ${response.statusText}`
            };
        }
        return await response.json();
    }
    getHeaders() {
        const headers = {
            'Content-Type': 'application/json'
        };
        if (this.apiKey) {
            headers['Authorization'] = `Bearer ${this.apiKey}`;
        }
        return headers;
    }
}
