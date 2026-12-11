import { onMounted, ref } from 'vue'

import { telegramBotUrl } from '../../constants/links'
import { readSignUpSourceUrls } from '../signUpSourceUrls/signUpSourceUrls'
import { telegramBotLink } from './telegramBotLink'

// The link to the bot with where the visitor came from (BRD-424). It is the plain link on the server and in the first
// client render, so the page hydrates as rendered, and gets the source once mounted. The saved first visit wins over
// the current page: the visitor may have moved on from the landing before pressing the button. The components mount
// before `rememberSignUpSourceUrls` runs (app.vue), so on a first visit the current URL is the landing one.
export const useTelegramBotUrl = () => {
  const url = ref(telegramBotUrl)

  onMounted(() => {
    url.value = telegramBotLink(readSignUpSourceUrls()?.landingUrl ?? globalThis.location.href)
  })

  return url
}
