/**
 * How long a live region stands empty before its message comes, in milliseconds. A region that
 * comes into the page together with its message may go unheard: Safari misses a text that follows
 * too soon after its region.
 */
export const LIVE_REGION_DELAY = 100
