import { defineStore } from 'pinia'
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

export type DeployType = 'backend' | 'frontend' | 'maintenance'

export const useDeployStore = defineStore('deploy', () => {
  const isDeploying = ref(false)
  const deployType = ref<DeployType>('backend')
  const title = ref('System is deploying')
  const message = ref('The backend server is updating to a new version. This page will reconnect automatically once ready.')
  const retrySeconds = ref(5)
  const isChecking = ref(false)
  const isBackendAlive = ref(false)
  const allowOfflineMode = ref(false)
  const autoRetryEnabled = ref(true)

  let timer: any = null

  function triggerDeploy(
    type: DeployType = 'backend',
    customTitle?: string,
    customMessage?: string,
    canOffline: boolean = true
  ) {
    // Avoid re-triggering if already deploying
    if (isDeploying.value && deployType.value === type) return

    isDeploying.value = true
    deployType.value = type
    allowOfflineMode.value = canOffline

    if (type === 'backend') {
      title.value = customTitle || 'Backend server is deploying'
      message.value =
        customMessage ||
        'Updating backend services or restarting. This usually takes 30–60 seconds.'
    } else if (type === 'frontend') {
      title.value = customTitle || 'Updating frontend'
      message.value =
        customMessage ||
        'A new frontend version is available. Syncing and reloading the latest assets...'
    } else {
      title.value = customTitle || 'System maintenance'
      message.value =
        customMessage || 'Scheduled system maintenance is in progress. Please check back in a few minutes.'
    }

    startAutoRetry()
  }

  function dismissDeploy() {
    isDeploying.value = false
    stopAutoRetry()
  }

  async function checkHealth(): Promise<boolean> {
    if (isChecking.value) return isBackendAlive.value
    isChecking.value = true

    try {
      const res = await fetch(`/api/health?t=${Date.now()}`, {
        headers: { Accept: 'application/json' },
        cache: 'no-cache'
      })

      if (res.ok) {
        const body = await res.json()
        if (body?.data?.status === 'UP' || body?.success) {
          isBackendAlive.value = true
          onSystemOnline()
          return true
        }
      }
    } catch {
      // Backend still down or deploying
    } finally {
      isChecking.value = false
    }

    isBackendAlive.value = false
    retrySeconds.value = 5
    return false
  }

  function onSystemOnline() {
    stopAutoRetry()
    ElMessage.success('System is back online!')
    setTimeout(() => {
      dismissDeploy()
      // If triggered by frontend update, reload to get fresh assets
      if (deployType.value === 'frontend') {
        window.location.reload()
      }
    }, 1200)
  }

  function startAutoRetry() {
    stopAutoRetry()
    retrySeconds.value = 5
    autoRetryEnabled.value = true

    timer = setInterval(() => {
      if (!autoRetryEnabled.value) return
      retrySeconds.value--
      if (retrySeconds.value <= 0) {
        checkHealth()
      }
    }, 1000)

    // Run first check after 800ms
    setTimeout(checkHealth, 800)
  }

  function stopAutoRetry() {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
  }

  function enableOfflineFallback() {
    dismissDeploy()
    ElMessage.info('Switched to Offline Mode with cached data.')
  }

  return {
    isDeploying,
    deployType,
    title,
    message,
    retrySeconds,
    isChecking,
    isBackendAlive,
    allowOfflineMode,
    autoRetryEnabled,
    triggerDeploy,
    dismissDeploy,
    checkHealth,
    startAutoRetry,
    stopAutoRetry,
    enableOfflineFallback
  }
})
