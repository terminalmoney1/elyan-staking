export declare function verifySignature(message: Uint8Array, signature: Uint8Array, publicKey: Uint8Array): Promise<boolean>;
export declare function canonicalStringify(obj: any): string;
export declare function verifyAttestation(attestation: string, nodeUrl?: string): Promise<boolean>;
