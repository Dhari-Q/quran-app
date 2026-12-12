import { AR_app, EN_app } from './app'
import { AR_home, EN_home } from './home'
import { AR_reader, EN_reader } from './reader'
import { AR_player, EN_player } from './player'

/** القاموس المُدمج: العربي مرجع لكل المفاتيح، والإنجليزي ملزم بكلها (يفرضه tsc) */
export const AR = {
  ...AR_app,
  ...AR_home,
  ...AR_reader,
  ...AR_player,
}

export const EN: Record<keyof typeof AR, string> = {
  ...EN_app,
  ...EN_home,
  ...EN_reader,
  ...EN_player,
}

export type DictKey = keyof typeof AR
