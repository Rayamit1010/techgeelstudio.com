import { metaMeasurementPayload } from "./meta-measurement";

/**
 * Lead attribution: where a visitor came from, recorded in the browser and
 * sent with every lead.
 *
 * Two touches are kept:
 *   - first touch (localStorage, never overwritten): the page and referrer of
 *     the visitor's very first visit, so a lead who first arrived from a blog
 *     post and converted weeks later is still credited to that post.
 *   - latest campaign touch (sessionStorage): UTM tags / ad click IDs and the
 *     external referrer of this session, which decide the channel.
 *
 * The backend derives the channel (App\Support\LeadAttribution::channel).
 * Nothing here identifies a person; it is stored only with a submitted lead.
 */

import { createAttributionTracker } from "./attribution-touch";

const { capture: captureAttribution, report: reportAttribution } = createAttributionTracker();

export type Attribution = ReturnType<typeof reportAttribution> & ReturnType<typeof metaMeasurementPayload>;

export { captureAttribution };

/** Fields to spread into any /api/leads request body. */
export function getAttribution(): Attribution {
  return { ...reportAttribution(), ...metaMeasurementPayload(true) };
}
