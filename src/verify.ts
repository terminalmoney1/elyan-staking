import { verify } from '@noble/ed25519';

export async function verifySignature(
  message: Uint8Array,
  signature: Uint8Array,
  publicKey: Uint8Array
): Promise<boolean> {
  try {
    return await verify(signature, message, publicKey);
  } catch {
    return false;
  }
}

export function canonicalStringify(obj: any): string {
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

export async function verifyAttestation(
  attestation: string,
  nodeUrl: string = 'https://50.28.86.131'
): Promise<boolean> {
  try {
    const response = await fetch(`${nodeUrl}/attestation/${attestation}`);
    if (!response.ok) return false;
    const data = await response.json();
    return data.valid === true;
  } catch {
    return false;
  }
}
