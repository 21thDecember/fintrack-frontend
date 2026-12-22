<template>
  <el-dialog v-model="visible" width="360px" class="pomodoro-dialog" :show-close="true" align-center>
    <div class="pomodoro" :class="p.phase">
      <el-progress
        type="circle"
        :percentage="p.percent"
        :width="220"
        :stroke-width="6"
        :color="ringColor"
        :show-text="true"
      >
        <div class="ring-inner">
          <span class="phase">{{ p.phase === 'focus' ? 'Focus' : 'Break' }}</span>
          <span class="clock">{{ p.display }}</span>
          <span class="count">{{ p.completedToday }} today</span>
        </div>
      </el-progress>

      <div v-if="p.phase === 'focus' && p.isIdle" class="duration">
        <button
          v-for="m in PRESETS"
          :key="m"
          type="button"
          class="chip"
          :class="{ active: p.focusMinutes === m }"
          @click="p.focusMinutes = m"
        >
          {{ m }}m
        </button>
        <el-input-number
          v-model="p.focusMinutes"
          :min="1"
          :max="240"
          :controls="false"
          size="small"
          class="custom"
          aria-label="Minutes"
        />
      </div>

      <div class="actions">
        <template v-if="p.phase === 'focus'">
          <el-button v-if="!p.running" type="primary" size="large" round class="main" @click="p.start">
            {{ p.isIdle ? 'Start' : 'Resume' }}
          </el-button>
          <el-button v-else size="large" round class="main" @click="p.pause">Pause</el-button>
          <div v-if="!p.isIdle" class="secondary">
            <el-button text @click="p.finishFocus">Finish</el-button>
            <el-button text @click="p.resetClock">Reset</el-button>
          </div>
        </template>
        <el-button v-else size="large" round class="main" @click="p.skipBreak">Skip break</el-button>
      </div>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { usePomodoroStore } from '@/stores/pomodoro'

const PRESETS = [25, 50, 90]

const visible = defineModel<boolean>({ default: false })
const p = usePomodoroStore()
const ringColor = computed(() =>
  p.phase === 'focus' ? 'var(--el-color-primary)' : 'var(--el-color-success)'
)
</script>

<style scoped lang="scss">
.pomodoro {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  padding: 4px 0 8px;

  :deep(.el-progress-circle__track) { stroke: var(--el-fill-color); }

  .ring-inner {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }

  .phase {
    font-size: 12px;
    letter-spacing: 2px;
    text-transform: uppercase;
    color: var(--el-text-color-secondary);
  }

  .clock {
    font-size: 48px;
    font-weight: 300;
    line-height: 1.1;
    font-variant-numeric: tabular-nums;
    color: var(--el-text-color-primary);
  }

  .count {
    font-size: 12px;
    color: var(--el-text-color-placeholder);
  }

  &.break .clock { color: var(--el-color-success); }

  .duration {
    display: flex;
    gap: 6px;
    align-items: center;
  }

  .chip {
    height: 28px;
    padding: 0 12px;
    border: 1px solid var(--el-border-color);
    border-radius: 14px;
    background: transparent;
    color: var(--el-text-color-regular);
    font-size: 13px;
    cursor: pointer;
    transition: all 0.15s;

    &:hover { border-color: var(--el-color-primary); }
    &.active {
      border-color: var(--el-color-primary);
      background: var(--el-color-primary-light-9);
      color: var(--el-color-primary);
    }
  }

  .custom {
    width: 56px;
    :deep(.el-input__wrapper) { border-radius: 14px; }
  }

  .actions {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;

    .main { min-width: 160px; }
    .secondary { display: flex; }
  }
}
</style>

<style lang="scss">
.pomodoro-dialog .el-dialog__header { padding-bottom: 0; }
</style>
