import { AR_app, EN_app } from './app'
import { AR_home, EN_home } from './home'
import { AR_reader, EN_reader } from './reader'
import { AR_player, EN_player } from './player'
import { AR_prayer, EN_prayer } from './prayer'
import { AR_wird, EN_wird } from './wird'
import { AR_adhkar, EN_adhkar } from './adhkar'
import { AR_notes, EN_notes } from './notes'
import { AR_sources, EN_sources } from './sources'

/** القاموس المُدمج: العربي مرجع لكل المفاتيح، والإنجليزي ملزم بكلها (يفرضه tsc) */
export const AR = {
  ...AR_app,
  ...AR_home,
  ...AR_reader,
  ...AR_player,
  ...AR_prayer,
  ...AR_wird,
  ...AR_adhkar,
  ...AR_notes,
  ...AR_sources,
}

export const EN: Record<keyof typeof AR, string> = {
  ...EN_app,
  ...EN_home,
  ...EN_reader,
  ...EN_player,
  ...EN_prayer,
  ...EN_wird,
  ...EN_adhkar,
  ...EN_notes,
  ...EN_sources,
}

export type DictKey = keyof typeof AR
