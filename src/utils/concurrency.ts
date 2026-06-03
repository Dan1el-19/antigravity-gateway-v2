export class ConcurrencyLimiter {
  private active = 0

  constructor(private readonly max: number) {}

  async run<T>(fn: () => Promise<T>): Promise<T> {
    if (this.active >= this.max) {
      throw new Error('Too many concurrent requests')
    }
    this.active += 1
    try {
      return await fn()
    } finally {
      this.active -= 1
    }
  }
}
