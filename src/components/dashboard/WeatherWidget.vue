<template>
  <div class="weather-widget-wrapper">
    <el-popover
      placement="bottom-end"
      :width="360"
      trigger="click"
      popper-class="weather-popover-panel"
    >
      <template #reference>
        <button class="weather-pill-btn" :class="{ loading: isLoading }" type="button">
          <!-- Loading skeleton/spinner -->
          <template v-if="isLoading && !weather">
            <span class="weather-loading-icon">⏳</span>
            <span class="weather-city">Da Nang...</span>
          </template>

          <!-- Normal display -->
          <template v-else-if="weather">
            <span class="weather-loc">
              <span class="pin-dot"></span>
              Da Nang
            </span>
            <span class="weather-divider">|</span>
            <span class="weather-emoji">{{ currentCondition.emoji }}</span>
            <span class="weather-temp">{{ weather.current.temperature }}°C</span>
            <span class="weather-desc">{{ currentCondition.label }}</span>
            <span v-if="todayForecast" class="weather-range">
              {{ todayForecast.minTemp }}° - {{ todayForecast.maxTemp }}°
            </span>
          </template>

          <!-- Error fallback -->
          <template v-else>
            <span class="weather-emoji">⛅</span>
            <span class="weather-city">Da Nang</span>
          </template>
        </button>
      </template>

      <!-- Popover Content: Detailed Weather & 5-Day Forecast -->
      <div class="weather-card-popover">
        <!-- Header -->
        <div class="popover-header">
          <div class="header-left">
            <div class="city-name">
              <span class="city-pin">📍</span>
              <strong>Da Nang, Vietnam</strong>
            </div>
            <span class="update-time">
              Updated: {{ lastUpdatedText }}
            </span>
          </div>

          <button
            class="refresh-icon-btn"
            :class="{ spinning: isLoading }"
            title="Refresh weather"
            :disabled="isLoading"
            @click="fetchWeather(true)"
          >
            <el-icon><Refresh /></el-icon>
          </button>
        </div>

        <!-- Current Details -->
        <div v-if="weather" class="current-weather-box">
          <div class="current-main">
            <div class="temp-big">
              <span class="big-emoji">{{ currentCondition.emoji }}</span>
              <div class="temp-text-group">
                <span class="temp-number">{{ weather.current.temperature }}°C</span>
                <span class="condition-name">{{ currentCondition.label }}</span>
              </div>
            </div>
            <div class="feels-like">
              Feels like: <strong>{{ weather.current.apparentTemperature }}°C</strong>
            </div>
          </div>

          <!-- Secondary Indicators: Humidity, Wind, Rain probability -->
          <div class="weather-indicators-grid">
            <div class="indicator-item">
              <span class="ind-icon">💧</span>
              <div class="ind-meta">
                <span class="ind-label">Humidity</span>
                <strong class="ind-val">{{ weather.current.humidity }}%</strong>
              </div>
            </div>

            <div class="indicator-item">
              <span class="ind-icon">💨</span>
              <div class="ind-meta">
                <span class="ind-label">Wind</span>
                <strong class="ind-val">{{ weather.current.windSpeed }} km/h</strong>
              </div>
            </div>

            <div class="indicator-item">
              <span class="ind-icon">🌧️</span>
              <div class="ind-meta">
                <span class="ind-label">Rain chance</span>
                <strong class="ind-val">{{ todayForecast?.precipitationProbability || 0 }}%</strong>
              </div>
            </div>
          </div>
        </div>

        <!-- Daily Forecast (Next 5 Days) -->
        <div v-if="weather && weather.daily.length > 0" class="forecast-section">
          <div class="forecast-title">Upcoming Forecast</div>
          <div class="forecast-list">
            <div
              v-for="(day, idx) in weather.daily.slice(0, 5)"
              :key="day.date"
              class="forecast-day-row"
              :class="{ today: idx === 0 }"
            >
              <span class="day-label">{{ formatDayLabel(day.date, idx) }}</span>
              <div class="day-center">
                <span class="day-emoji">{{ getCondition(day.weatherCode).emoji }}</span>
                <span class="day-condition-text">{{ getCondition(day.weatherCode).label }}</span>
              </div>
              <div class="day-rain" v-if="day.precipitationProbability > 0">
                <span class="rain-drop">💧</span>
                <span>{{ day.precipitationProbability }}%</span>
              </div>
              <div class="day-rain none" v-else>
                <span>-</span>
              </div>
              <div class="day-temps">
                <span class="t-min">{{ day.minTemp }}°</span>
                <span class="t-sep">/</span>
                <span class="t-max">{{ day.maxTemp }}°C</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Error Alert if failed -->
        <div v-if="errorMsg && !weather" class="error-box">
          <p>{{ errorMsg }}</p>
          <el-button size="small" type="primary" @click="fetchWeather(true)">Retry</el-button>
        </div>

        <div class="popover-footer">
          <span>Weather data by Open-Meteo</span>
        </div>
      </div>
    </el-popover>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Refresh } from '@element-plus/icons-vue'
import {
  weatherApi,
  getWeatherCondition,
  type WeatherData,
  type WeatherCondition
} from '@/api/weatherApi'
import dayjs from '@/utils/date'

const weather = ref<WeatherData | null>(null)
const isLoading = ref(false)
const errorMsg = ref<string | null>(null)

const currentCondition = computed<WeatherCondition>(() => {
  if (!weather.value) return { label: 'Loading...', emoji: '⛅' }
  return getWeatherCondition(weather.value.current.weatherCode, weather.value.current.isDay)
})

const todayForecast = computed(() => {
  if (!weather.value || !weather.value.daily.length) return null
  return weather.value.daily[0]
})

const lastUpdatedText = computed(() => {
  if (!weather.value) return '--:--'
  return dayjs(weather.value.fetchedAt).format('HH:mm')
})

function getCondition(code: number): WeatherCondition {
  return getWeatherCondition(code, 1)
}

function formatDayLabel(dateStr: string, idx: number): string {
  if (idx === 0) return 'Today'
  if (idx === 1) return 'Tomorrow'
  const d = dayjs(dateStr)
  return d.format('ddd, DD/MM')
}

async function fetchWeather(forceRefresh = false) {
  isLoading.value = true
  errorMsg.value = null
  try {
    const data = await weatherApi.getDaNangWeather(forceRefresh)
    weather.value = data
  } catch (err: any) {
    console.error('Weather load error:', err)
    errorMsg.value = 'Failed to load weather data.'
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  fetchWeather(false)
})
</script>

<style scoped lang="scss">
.weather-widget-wrapper {
  display: inline-flex;
  align-items: center;

  .weather-pill-btn {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    background: var(--app-card-bg);
    border: 1px solid var(--app-card-border);
    border-radius: 9999px;
    padding: 6px 14px;
    cursor: pointer;
    font-size: 0.8125rem;
    color: var(--app-text);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.03);
    transition: all var(--dur-base) var(--ease-out);
    white-space: nowrap;

    &:hover {
      border-color: rgba(59, 130, 246, 0.4);
      background: rgba(59, 130, 246, 0.04);
      transform: translateY(-1px);
      box-shadow: 0 3px 8px rgba(59, 130, 246, 0.08);
    }

    &:active {
      transform: translateY(0);
    }

    .weather-loc {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-weight: 700;
      color: var(--color-primary);

      .pin-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: var(--color-primary);
        animation: pulsePin 2s infinite;
      }
    }

    .weather-divider {
      color: var(--app-card-border);
      font-size: 0.75rem;
    }

    .weather-emoji {
      font-size: 1rem;
      line-height: 1;
    }

    .weather-temp {
      font-weight: 700;
      color: var(--app-text);
    }

    .weather-desc {
      color: var(--app-text-muted);
      font-weight: 500;
      font-size: 0.78125rem;
    }

    .weather-range {
      color: var(--app-text-muted);
      font-size: 0.75rem;
      background: rgba(0, 0, 0, 0.04);
      padding: 1px 6px;
      border-radius: 4px;
    }

    @media (max-width: 640px) {
      .weather-desc,
      .weather-range {
        display: none;
      }
      padding: 5px 10px;
    }
  }
}

@keyframes pulsePin {
  0% { transform: scale(0.95); opacity: 0.8; }
  50% { transform: scale(1.3); opacity: 1; }
  100% { transform: scale(0.95); opacity: 0.8; }
}

// Popover Content styling
.weather-card-popover {
  display: flex;
  flex-direction: column;
  gap: 12px;
  color: var(--app-text);

  .popover-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid var(--app-card-border);
    padding-bottom: 8px;

    .header-left {
      display: flex;
      flex-direction: column;
      gap: 2px;

      .city-name {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 0.9375rem;
        color: var(--app-text);
      }

      .update-time {
        font-size: 0.6875rem;
        color: var(--app-text-muted);
      }
    }

    .refresh-icon-btn {
      width: 28px;
      height: 28px;
      border-radius: 6px;
      border: 1px solid var(--app-card-border);
      background: var(--app-card-bg);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: var(--app-text-muted);
      transition: all var(--dur-base) var(--ease-out);

      &:hover:not(:disabled) {
        color: var(--color-primary);
        border-color: var(--color-primary);
        background: rgba(59, 130, 246, 0.08);
      }

      &.spinning {
        animation: spin 1s linear infinite;
        cursor: not-allowed;
      }
    }
  }

  .current-weather-box {
    display: flex;
    flex-direction: column;
    gap: 10px;
    background: linear-gradient(135deg, rgba(59, 130, 246, 0.06) 0%, rgba(139, 92, 246, 0.06) 100%);
    border: 1px solid rgba(59, 130, 246, 0.15);
    border-radius: 10px;
    padding: 12px 14px;

    .current-main {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .temp-big {
        display: flex;
        align-items: center;
        gap: 10px;

        .big-emoji {
          font-size: 2.2rem;
          line-height: 1;
        }

        .temp-text-group {
          display: flex;
          flex-direction: column;

          .temp-number {
            font-size: 1.5rem;
            font-weight: 800;
            color: var(--app-text);
            line-height: 1.1;
          }

          .condition-name {
            font-size: 0.8125rem;
            color: var(--app-text-muted);
            font-weight: 500;
          }
        }
      }

      .feels-like {
        font-size: 0.75rem;
        color: var(--app-text-muted);
        text-align: right;

        strong {
          color: var(--app-text);
        }
      }
    }

    .weather-indicators-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      padding-top: 8px;
      border-top: 1px dashed rgba(59, 130, 246, 0.2);

      .indicator-item {
        display: flex;
        align-items: center;
        gap: 6px;

        .ind-icon {
          font-size: 1rem;
        }

        .ind-meta {
          display: flex;
          flex-direction: column;

          .ind-label {
            font-size: 0.625rem;
            color: var(--app-text-muted);
            text-transform: uppercase;
            letter-spacing: 0.02em;
          }

          .ind-val {
            font-size: 0.78125rem;
            font-weight: 700;
            color: var(--app-text);
          }
        }
      }
    }
  }

  .forecast-section {
    display: flex;
    flex-direction: column;
    gap: 8px;

    .forecast-title {
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--app-text-muted);
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }

    .forecast-list {
      display: flex;
      flex-direction: column;
      gap: 6px;

      .forecast-day-row {
        display: grid;
        grid-template-columns: 80px 1fr 48px 96px;
        gap: 8px;
        align-items: center;
        font-size: 0.78125rem;
        padding: 5px 8px;
        border-radius: 6px;
        transition: background var(--dur-fast) var(--ease-out);

        &:hover {
          background: rgba(0, 0, 0, 0.03);
        }

        &.today {
          background: rgba(59, 130, 246, 0.06);
          font-weight: 600;
          color: var(--color-primary);
        }

        .day-label {
          color: var(--app-text);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .day-center {
          display: flex;
          align-items: center;
          gap: 6px;
          min-width: 0;

          .day-emoji {
            font-size: 0.95rem;
          }

          .day-condition-text {
            font-size: 0.75rem;
            color: var(--app-text-muted);
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
        }

        .day-rain {
          display: flex;
          align-items: center;
          gap: 2px;
          font-size: 0.6875rem;
          color: var(--color-primary);
          font-weight: 600;

          &.none {
            color: var(--app-text-muted);
            justify-content: center;
          }
        }

        .day-temps {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 3px;
          font-size: 0.75rem;
          font-weight: 600;
          white-space: nowrap;

          .t-min {
            color: var(--app-text-muted);
          }

          .t-sep {
            color: var(--app-card-border);
            font-size: 0.65rem;
          }

          .t-max {
            color: var(--app-text);
          }
        }
      }
    }
  }

  .error-box {
    text-align: center;
    padding: 12px;
    font-size: 0.8125rem;
    color: var(--color-danger);
  }

  .popover-footer {
    border-top: 1px solid var(--app-card-border);
    padding-top: 6px;
    font-size: 0.625rem;
    color: var(--app-text-muted);
    text-align: center;
  }
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>
