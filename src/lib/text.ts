/**
 * Teks UI dari src/content/ui-text.json. Komponen tidak menulis teks UI sendiri.
 * Placeholder `{nama}` diganti dari `vars`; token `{namaP}`/`{namaL}` dari characters.json.
 */
import uiTextJson from '@/content/ui-text.json'
import { fillCharacterNames, uiText } from '@/content'

export type UiKey = keyof typeof uiTextJson

export function t(key: UiKey, vars: Record<string, string | number> = {}): string {
  const template = uiText[key]
  if (template === undefined) throw new Error(`Teks UI "${key}" tidak ada di ui-text.json`)
  const filled = template.replace(/\{([a-zA-Z]+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  )
  return fillCharacterNames(filled)
}
