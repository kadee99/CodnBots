// Process-local demo safeguards. These are not identity-based quotas.
// Use a shared authenticated limiter before deploying multiple server instances.
export function createGenerationLimiter({
  maxRequests = 30,
  windowMs = 60_000,
  maxConcurrent = 3,
  now = Date.now,
} = {}) {
  for (const [name, value] of Object.entries({ maxRequests, windowMs, maxConcurrent })) {
    if (!Number.isSafeInteger(value) || value < 1) throw new RangeError(`${name} must be a positive integer.`)
  }

  let windowStart = now()
  let started = 0
  let active = 0

  return {
    acquire() {
      const time = now()
      if (time < windowStart || time - windowStart >= windowMs) {
        windowStart = time
        started = 0
      }
      if (started >= maxRequests) {
        return { allowed: false, retryAfter: Math.max(1, Math.ceil((windowStart + windowMs - time) / 1000)) }
      }
      if (active >= maxConcurrent) return { allowed: false, retryAfter: 1 }

      started += 1
      active += 1
      let released = false
      return {
        allowed: true,
        release() {
          if (released) return
          released = true
          active -= 1
        },
      }
    },
  }
}
