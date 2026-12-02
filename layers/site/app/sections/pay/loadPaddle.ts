type EventCallback = (event: { name: string }) => void

export interface PaddleCheckout {
  Checkout: { open: (options: { settings: { locale: string }; transactionId: string }) => void }
  Environment: { set: (environment: 'sandbox') => void }
  Initialize: (options: {
    checkout: { settings: { locale: string } }
    eventCallback: EventCallback
    token: string
  }) => void
  Initialized: boolean
  Update: (options: { eventCallback: EventCallback }) => void
}

let loading: Promise<PaddleCheckout> | undefined

export function loadPaddle(): Promise<PaddleCheckout> {
  const browser = window as Window & { Paddle?: PaddleCheckout }
  if (browser.Paddle) {
    return Promise.resolve(browser.Paddle)
  }
  loading ??= new Promise<PaddleCheckout>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://cdn.paddle.com/paddle/v2/paddle.js'
    const failed = () => {
      script.remove()
      reject(new Error('Unable to load Paddle.js'))
    }
    script.onerror = failed
    script.onload = () => (browser.Paddle ? resolve(browser.Paddle) : failed())
    document.head.append(script)
  }).catch((error: unknown) => {
    loading = undefined
    throw error
  })
  return loading
}
