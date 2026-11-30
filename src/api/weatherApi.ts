export interface CurrentWeather {
  time: string
  temperature: number
  apparentTemperature: number
  humidity: number
  isDay: number
  weatherCode: number
  windSpeed: number
}

export interface DailyForecast {
  date: string
  weatherCode: number
  maxTemp: number
  minTemp: number
  precipitationProbability: number
}

export interface WeatherData {
  city: string
  current: CurrentWeather
  daily: DailyForecast[]
  fetchedAt: number
}

export interface WeatherCondition {
  label: string
  emoji: string
}

export function getWeatherCondition(code: number, isDay = 1): WeatherCondition {
  switch (code) {
    case 0:
      return isDay ? { label: 'Trời quang đãng', emoji: '☀️' } : { label: 'Trời trong đêm', emoji: '🌙' }
    case 1:
      return isDay ? { label: 'Ít mây, nắng nhẹ', emoji: '🌤️' } : { label: 'Ít mây về đêm', emoji: '🌕' }
    case 2:
      return { label: 'Mây rải rác', emoji: '⛅' }
    case 3:
      return { label: 'Nhiều mây', emoji: '☁️' }
    case 45:
    case 48:
      return { label: 'Có sương mù', emoji: '🌫️' }
    case 51:
    case 53:
    case 55:
      return { label: 'Mưa phùn nhẹ', emoji: '🌦️' }
    case 56:
    case 57:
      return { label: 'Mưa phùn lạnh', emoji: '🌨️' }
    case 61:
      return { label: 'Mưa rào nhẹ', emoji: '🌦️' }
    case 63:
      return { label: 'Mưa vừa', emoji: '🌧️' }
    case 65:
      return { label: 'Mưa to', emoji: '🌧️' }
    case 66:
    case 67:
      return { label: 'Mưa lạnh buốt', emoji: '🌨️' }
    case 71:
    case 73:
    case 75:
    case 77:
      return { label: 'Tuyết rơi', emoji: '❄️' }
    case 80:
      return { label: 'Mưa rào rải rác', emoji: '🌦️' }
    case 81:
      return { label: 'Mưa rào', emoji: '🌧️' }
    case 82:
      return { label: 'Mưa rào rất to', emoji: '⛈️' }
    case 85:
    case 86:
      return { label: 'Mưa tuyết', emoji: '🌨️' }
    case 95:
      return { label: 'Có dông sét', emoji: '⛈️' }
    case 96:
    case 99:
      return { label: 'Dông sét mạnh, mưa đá', emoji: '⛈️' }
    default:
      return { label: 'Nhiều mây', emoji: '⛅' }
  }
}

const CACHE_KEY = 'fintrack_weather_danang'
const CACHE_TTL_MS = 15 * 60 * 1000 // 15 phút

export const weatherApi = {
  getDaNangWeather: async (forceRefresh = false): Promise<WeatherData> => {
    if (!forceRefresh) {
      try {
        const cached = localStorage.getItem(CACHE_KEY)
        if (cached) {
          const parsed: WeatherData = JSON.parse(cached)
          if (Date.now() - parsed.fetchedAt < CACHE_TTL_MS) {
            return parsed
          }
        }
      } catch (e) {
        console.warn('Weather cache read error:', e)
      }
    }

    // Tọa độ thành phố Đà Nẵng
    const latitude = 16.0544
    const longitude = 108.2022
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FBangkok`

    const response = await fetch(url)
    if (!response.ok) {
      throw new Error(`Weather API error: ${response.status}`)
    }

    const data = await response.json()

    const current: CurrentWeather = {
      time: data.current.time,
      temperature: Math.round(data.current.temperature_2m * 10) / 10,
      apparentTemperature: Math.round(data.current.apparent_temperature * 10) / 10,
      humidity: data.current.relative_humidity_2m,
      isDay: data.current.is_day,
      weatherCode: data.current.weather_code,
      windSpeed: Math.round(data.current.wind_speed_10m * 10) / 10
    }

    const daily: DailyForecast[] = (data.daily.time || []).map((dateStr: string, idx: number) => ({
      date: dateStr,
      weatherCode: data.daily.weather_code[idx] ?? 0,
      maxTemp: Math.round((data.daily.temperature_2m_max[idx] ?? 0) * 10) / 10,
      minTemp: Math.round((data.daily.temperature_2m_min[idx] ?? 0) * 10) / 10,
      precipitationProbability: data.daily.precipitation_probability_max[idx] ?? 0
    }))

    const result: WeatherData = {
      city: 'Đà Nẵng',
      current,
      daily,
      fetchedAt: Date.now()
    }

    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(result))
    } catch (e) {
      console.warn('Weather cache save error:', e)
    }

    return result
  }
}
