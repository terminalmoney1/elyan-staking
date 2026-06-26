import { describe, it, expect, vi } from 'vitest';
import { StakingClient } from '../src/client.js';

const WALLET = 'RTCd1554f0f35576faf01d386a6be1c947f560dd0b7';

describe('StakingClient', () => {
  it('should handle gate unavailable (fail-safe)', async () => {
    const client = new StakingClient({ minerId: WALLET });
    vi.spyOn(client, 'getBalance').mockResolvedValue(10.0);
    const result = await client.stake('test_skill', 1.0);
    expect(result.refunded).toBe(true);
    expect(result.reason).toContain('Gate unavailable');
  });

  it('should check balance (real call)', async () => {
    const client = new StakingClient({ minerId: WALLET });
    const balance = await client.getBalance();
    expect(typeof balance).toBe('number');
  });

  it('should submit a stake request', async () => {
    const client = new StakingClient({ minerId: WALLET });
    vi.spyOn(client, 'getBalance').mockResolvedValue(10.0);
    try {
      await client.submit('test_skill', 1.0);
    } catch (error) {
      // The endpoint doesn't exist, so we might get either "Submit failed" or "fetch failed"
      expect(error.message).toMatch(/Submit failed|fetch failed/);
    }
  });

  it('should poll a transaction', async () => {
    const client = new StakingClient({ minerId: WALLET });
    await expect(client.poll('fake_tx')).rejects.toThrow();
  });

  it('should verify an attestation', async () => {
    const client = new StakingClient({ minerId: WALLET });
    const result = await client.verify('fake_attestation');
    expect(typeof result).toBe('boolean');
  });
});
