import type { TokenSegments } from "./token"

export type TokenHistoryEntryLike = {
  seedId?: string
  segments?: TokenSegments
  prefixCanonical?: string
  suffixCanonical?: string
  volatileCanonical?: string
}

export type TokenResultLike = {
  seedId: string
  segments: TokenSegments
  prefixCanonical: string
  suffixCanonical: string
  volatileCanonical: string
}
