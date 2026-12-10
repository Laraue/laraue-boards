import { onMounted, ref } from 'vue'

import { useRequestURL } from '#app'

import { readSignUpSourceUrls } from './signUpSourceUrls'
import { telegramSignUpUrl } from './telegramSignUpUrl'

export const useTelegramSignUpUrl = () => {
  const landingUrl = useRequestURL().href
  const link = ref(telegramSignUpUrl(landingUrl))
  onMounted(() => {
    const firstVisit = readSignUpSourceUrls()
    if (firstVisit) {
      link.value = telegramSignUpUrl(firstVisit.landingUrl)
    }
  })
  return link
}
