import { ed25519 } from '@noble/ed25519';
export async function verifySignature(message, signature, publicKey) {
    try {
        return await ed25519.verify(signature, message, publicKey);
    }
    catch {
        return false;
    }
}
export function canonicalStringify(obj) {
    if (obj === null || typeof obj !== 'object') {
        return JSON.stringify(obj);
    }
    if (Array.isArray(obj)) {
        return '[' + obj.map(canonicalStringify).join(',') + ']';
    }
    const sortedKeys = Object.keys(obj).sort();
    const parts = sortedKeys.map(key => {
        const value = canonicalStringify(obj[key]);
        return JSON.stringify(key) + ':' + value;
    });
    return '{' + parts.join(',') + '}';
}
export async function verifyAttestation(attestation, nodeUrl = 'https://50.28.86.131') {
    try {
        const response = await fetch(`${nodeUrl}/attestation/${attestation}`);
        if (!response.ok)
            return false;
        const data = await response.json();
        return data.valid === true;
    }
    catch {
        return false;
    }
}
