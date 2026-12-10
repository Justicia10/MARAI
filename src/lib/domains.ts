/** Label ranah evaluasi untuk layar (Bagian 11). Urutan mengikuti dokumen konsep. */
import { domainSchema, type Domain } from '@/content/schema'
import type { UiKey } from '@/lib/text'

export const DOMAINS = domainSchema.options

const LABEL_KEYS: Record<Domain, UiKey> = {
  'fisik-kesehatan-reproduksi': 'domain.fisik',
  'mental-emosional': 'domain.mental',
  ekonomi: 'domain.ekonomi',
  'tanggung-jawab-rumah-tangga': 'domain.rumahTangga',
  'kesetaraan-gender': 'domain.gender',
  'literasi-digital-keputusan': 'domain.digital',
}

export function domainLabelKey(domain: string): UiKey {
  const key = LABEL_KEYS[domain as Domain]
  if (!key) throw new Error(`Ranah tidak dikenal: ${domain}`)
  return key
}
