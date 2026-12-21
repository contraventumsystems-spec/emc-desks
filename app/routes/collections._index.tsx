import {redirect} from 'react-router';

/**
 * EMC has one catalog page with category filters; /collections lands there
 * instead of a list of raw Shopify collections.
 */
export function loader() {
  return redirect('/collections/all', 301);
}

export default function Collections() {
  return null;
}
