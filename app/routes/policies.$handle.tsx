import {Link, useLoaderData} from 'react-router';
import {BRAND} from '~/lib/brand';
import {POLICY_PAGES} from '~/lib/policies';
import type {Route} from './+types/policies.$handle';
import {type Shop} from '@shopify/hydrogen/storefront-api-types';

type SelectedPolicies = keyof Pick<
  Shop,
  'privacyPolicy' | 'shippingPolicy' | 'termsOfService' | 'refundPolicy'
>;

export const meta: Route.MetaFunction = ({data}) => {
  return [{title: `${data?.title ?? 'Politici'} | EMC – Electro Metal Construct`}];
};

export async function loader({params, context}: Route.LoaderArgs) {
  const page = POLICY_PAGES.find((p) => p.handle === params.handle);
  if (!page) {
    throw new Response('Pagina nu există', {status: 404});
  }

  const policyName = page.handle.replace(
    /-([a-z])/g,
    (_: unknown, m1: string) => m1.toUpperCase(),
  ) as SelectedPolicies;

  const data = await context.storefront
    .query(POLICY_CONTENT_QUERY, {
      variables: {
        privacyPolicy: false,
        shippingPolicy: false,
        termsOfService: false,
        refundPolicy: false,
        [policyName]: true,
        language: context.storefront.i18n?.language,
      },
    })
    .catch((error: unknown) => {
      console.error(error);
      return null;
    });

  const policy = data?.shop?.[policyName] ?? null;
  // Shopify's untranslated default title ("Privacy policy") is replaced by ours.
  return {title: page.title, body: policy?.body ?? null};
}

/**
 * Store policy page. Content comes from Shopify Admin → Settings → Policies.
 * While a policy is not filled in there, the page says so honestly and gives
 * a real contact: no raw error, no invented legal text. Launch blocker until
 * EMC publishes the approved text.
 */
export default function Policy() {
  const {title, body} = useLoaderData<typeof loader>();

  return (
    <div className="policy">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Acasă</Link>
        <span>/</span>
        <Link to="/policies">Politici</Link>
        <span>/</span>
        <span>{title}</span>
      </nav>
      <h1 style={{marginTop: '1.5rem'}}>{title}</h1>
      {body ? (
        <div className="policy-body" dangerouslySetInnerHTML={{__html: body}} />
      ) : (
        <div className="policy-body">
          <p className="lead">
            Textul complet al acestei politici este în curs de aprobare și va
            fi publicat aici înainte de lansare.
          </p>
          <p>
            Până atunci îți răspundem direct la orice întrebare: telefon{' '}
            <a href={BRAND.phoneHref}>{BRAND.phone}</a> sau e-mail{' '}
            <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a>.
          </p>
        </div>
      )}
      <p style={{marginTop: '3rem'}}>
        <Link to="/policies">← Toate politicile</Link>
      </p>
    </div>
  );
}

// NOTE: https://shopify.dev/docs/api/storefront/latest/objects/Shop
const POLICY_CONTENT_QUERY = `#graphql
  fragment Policy on ShopPolicy {
    body
    handle
    id
    title
    url
  }
  query Policy(
    $country: CountryCode
    $language: LanguageCode
    $privacyPolicy: Boolean!
    $refundPolicy: Boolean!
    $shippingPolicy: Boolean!
    $termsOfService: Boolean!
  ) @inContext(language: $language, country: $country) {
    shop {
      privacyPolicy @include(if: $privacyPolicy) {
        ...Policy
      }
      shippingPolicy @include(if: $shippingPolicy) {
        ...Policy
      }
      termsOfService @include(if: $termsOfService) {
        ...Policy
      }
      refundPolicy @include(if: $refundPolicy) {
        ...Policy
      }
    }
  }
` as const;
