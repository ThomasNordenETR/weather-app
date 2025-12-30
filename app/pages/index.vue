<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { NConfigProvider, NCard, NSpace, NStatistic, NTag, NSpin, NResult, NSelect } from 'naive-ui'

interface CurrentWeather {
  temperature: number
  windspeed: number
  winddirection: number
  weathercode: number
  is_day: number
  time: string
  city: string
}

const loading = ref(true)
const errorMessage = ref<string | null>(null)
const weather = ref<CurrentWeather | null>(null)
const selectedCity = ref('gothenburg')

const cityOptions = [
  { label: 'Gothenburg, Sweden', value: 'gothenburg' },
  { label: 'Huddinge, Sweden', value: 'huddinge' },
  { label: 'Västerås, Sweden', value: 'vasteras' },
  { label: 'Hamilton, New Zealand', value: 'hamilton' },
  { label: 'Holmsund, Sweden', value: 'holmsund' }
]

async function loadWeather() {
  loading.value = true
  errorMessage.value = null
  try {
    const res = await fetch(`/api/weather?city=${selectedCity.value}`)
    if (!res.ok) throw new Error('Failed to load weather')
    weather.value = await res.json()
  } catch (err: any) {
    errorMessage.value = err?.message || 'Unknown error'
  } finally {
    loading.value = false
  }
}

onMounted(loadWeather)

// Watch for city changes and reload weather
watch(selectedCity, loadWeather)

function formatWindDirection(deg: number): string {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  const idx = Math.round(deg / 45) % 8
  return directions[idx] || 'N'
}

function describeWeather(code: number): string {
  // Simplified mapping based on Open-Meteo WMO weather codes
  const map: Record<number, string> = {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Fog', 48: 'Depositing rime fog',
    51: 'Light drizzle', 53: 'Drizzle', 55: 'Dense drizzle',
    56: 'Freezing drizzle', 57: 'Dense freezing drizzle',
    61: 'Slight rain', 63: 'Rain', 65: 'Heavy rain',
    66: 'Freezing rain', 67: 'Heavy freezing rain',
    71: 'Slight snow', 73: 'Snow', 75: 'Heavy snow',
    77: 'Snow grains',
    80: 'Rain showers', 81: 'Heavy rain showers', 82: 'Violent rain showers',
    85: 'Snow showers', 86: 'Heavy snow showers',
    95: 'Thunderstorm', 96: 'Thunderstorm with hail', 99: 'Thunderstorm with heavy hail'
  }
  return map[code] ?? `Code ${code}`
}

// Computed property for time-based gradient background
const backgroundGradient = computed(() => {
  const now = new Date()
  const hour = now.getHours()
  
  // Define different gradients for different times of day
  if (hour >= 5 && hour < 7) {
    // Dawn: soft pink to orange
    return 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 50%, #fecfef 100%)'
  } else if (hour >= 7 && hour < 12) {
    // Morning: light blue to white
    return 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)'
  } else if (hour >= 12 && hour < 17) {
    // Afternoon: bright blue to light blue
    return 'linear-gradient(135deg, #74b9ff 0%, #0984e3 100%)'
  } else if (hour >= 17 && hour < 20) {
    // Evening: orange to purple
    return 'linear-gradient(135deg, #fd79a8 0%, #fdcb6e 50%, #e84393 100%)'
  } else {
    // Night: dark blue to purple
    return 'linear-gradient(135deg, #2d3436 0%, #636e72 50%, #74b9ff 100%)'
  }
})
</script>

<template>
  <div class="app-background" :style="{ background: backgroundGradient }">
    <NConfigProvider>
      <div style="max-width: 900px; margin: 0 auto; padding: 40px 16px; min-height: 100vh; display: flex; align-items: center; justify-content: center;">
        <NSpin :show="loading" style="width: 100%;">
          <template v-if="errorMessage">
            <NCard style="backdrop-filter: blur(10px); background-color: rgba(255, 255, 255, 0.9); box-shadow: 0 12px 48px rgba(0, 0, 0, 0.25), 0 4px 16px rgba(0, 0, 0, 0.15);">
              <NResult status="error" title="Failed to load weather" :description="errorMessage" />
            </NCard>
          </template>

          <template v-else-if="weather">
            <NSpace vertical :size="24" style="width: 100%;">
              <!-- City selector card -->
              <NCard size="large" style="backdrop-filter: blur(10px); background-color: rgba(255, 255, 255, 0.9); box-shadow: 0 12px 48px rgba(0, 0, 0, 0.25), 0 4px 16px rgba(0, 0, 0, 0.15);">
                <NSpace align="center" justify="space-between">
                  <span style="font-weight: 500;">Select City:</span>
                  <NSelect
                    v-model:value="selectedCity"
                    :options="cityOptions"
                    style="min-width: 200px;"
                    placeholder="Choose a city"
                  />
                </NSpace>
              </NCard>

              <!-- Main weather info card -->
              <NCard :title="`${weather.city} — Current Weather`" size="large" style="backdrop-filter: blur(10px); background-color: rgba(255, 255, 255, 0.9); box-shadow: 0 12px 48px rgba(0, 0, 0, 0.25), 0 4px 16px rgba(0, 0, 0, 0.15);">
                <template #header-extra>
                  <NTag type="success" v-if="weather?.is_day === 1">Day</NTag>
                  <NTag type="warning" v-else>Night</NTag>
                </template>
                <NSpace vertical :size="16">
                  <NTag size="large">{{ describeWeather(weather.weathercode) }}</NTag>
                  <small>Updated: {{ new Date(weather.time).toLocaleString() }}</small>
                </NSpace>
              </NCard>

              <!-- Weather metrics cards -->
              <div class="weather-cards-grid">
                <NCard size="large" style="backdrop-filter: blur(10px); background-color: rgba(255, 255, 255, 0.9); box-shadow: 0 12px 48px rgba(0, 0, 0, 0.25), 0 4px 16px rgba(0, 0, 0, 0.15);">
                  <NStatistic label="Temperature" :value="weather.temperature" suffix="°C" />
                </NCard>
                
                <NCard size="large" style="backdrop-filter: blur(10px); background-color: rgba(255, 255, 255, 0.9); box-shadow: 0 12px 48px rgba(0, 0, 0, 0.25), 0 4px 16px rgba(0, 0, 0, 0.15);">
                  <NStatistic label="Wind Speed" :value="weather.windspeed" suffix="km/h" />
                </NCard>
                
                <NCard size="large" style="backdrop-filter: blur(10px); background-color: rgba(255, 255, 255, 0.9); box-shadow: 0 12px 48px rgba(0, 0, 0, 0.25), 0 4px 16px rgba(0, 0, 0, 0.15);">
                  <NStatistic label="Wind Direction" :value="formatWindDirection(weather.winddirection)" />
                </NCard>
              </div>
            </NSpace>
          </template>

          <template v-else>
            <div />
          </template>
        </NSpin>
      </div>
    </NConfigProvider>
  </div>
</template>

<style scoped>
.app-background {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  transition: background 0.5s ease-in-out;
  overflow-y: auto;
}

.weather-cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  width: 100%;
}

@media (max-width: 768px) {
  .weather-cards-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
}

small {
  color: #666;
}
</style>


