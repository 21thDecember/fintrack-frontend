<template>
  <div class="goals-page">
    <!-- Header Section -->
    <div class="page-top-bar">
      <div class="title-group">
        <h1 class="page-title">
          Goals
        </h1>
      </div>

      <div class="action-group">
        <div class="view-switcher" role="tablist" aria-label="Display mode">
          <button
            type="button"
            class="switch-btn"
            :class="{ active: displayMode === 'grid' }"
            @click="setDisplayMode('grid')"
          >
            ☷ Grid
          </button>
          <button
            type="button"
            class="switch-btn"
            :class="{ active: displayMode === 'kanban' }"
            @click="setDisplayMode('kanban')"
          >
            ▦ Kanban
          </button>
        </div>
        <el-button type="primary" :icon="Plus" @click="openCreateModal()">
          New Goal
        </el-button>
      </div>
    </div>

    <!-- Compact Inline Statistics -->
    <div class="inline-stats">
      <div class="stat-pill">
        <span class="stat-label">Total Goals</span>
        <span class="stat-value">{{ goalStore.statistics?.totalGoals || 0 }}</span>
      </div>
      <span class="stat-sep" />
      <div class="stat-pill">
        <span class="stat-dot dot-amber" />
        <span class="stat-label">In Progress</span>
        <span class="stat-value">{{ goalStore.statistics?.inProgressGoals || 0 }}</span>
      </div>
      <span class="stat-sep" />
      <div class="stat-pill">
        <span class="stat-dot dot-red" />
        <span class="stat-label">Overdue</span>
        <span class="stat-value text-red-500">{{ goalStore.statistics?.overdueGoals || 0 }}</span>
      </div>
      <span class="stat-sep" />
      <div class="stat-pill">
        <span class="stat-dot dot-green" />
        <span class="stat-label">Avg. Progress</span>
        <span class="stat-value text-emerald-600">{{ goalStore.statistics?.averageProgressPercentage || 0 }}%</span>
      </div>
    </div>

    <!-- Category Filter Bar -->
    <div class="category-chips-bar">
      <button
        v-for="cat in categories"
        :key="cat.key"
        class="cat-chip"
        :class="{ active: goalStore.selectedCategory === cat.key }"
        @click="filterByCategory(cat.key as any)"
      >
        <span class="cat-icon">{{ cat.icon }}</span>
        <span class="cat-name">{{ cat.label }}</span>
      </button>
    </div>

    <!-- Goals Grid -->
    <div class="goals-content-area">
      <div v-if="goalStore.loading" class="loading-state">
        <el-loading :loading="true" />
      </div>

      <!-- Kanban View -->
      <div v-else-if="displayMode === 'kanban'" class="kanban-board">
        <div
          v-for="col in kanbanColumns"
          :key="col.status"
          class="kanban-col"
          :class="[`col-${col.status.toLowerCase()}`, { 'is-drag-over': dragOverStatus === col.status }]"
          @dragover.prevent="dragOverStatus = col.status"
          @dragleave="dragOverStatus = null"
          @drop="onDropGoal($event, col.status)"
        >
          <div class="kanban-col-header">
            <div class="col-title-group">
              <span class="col-dot" :class="col.dotClass" />
              <span class="col-title">{{ col.label }}</span>
              <span class="col-count">{{ goalsByStatus(col.status).length }}</span>
            </div>
            <button type="button" class="col-add-btn" title="New Goal" @click="openCreateModal(col.status)">
              <el-icon><Plus /></el-icon>
            </button>
          </div>

          <div class="kanban-cards">
            <div
              v-for="goal in goalsByStatus(col.status)"
              :key="goal.id"
              class="kanban-card"
              :class="[`card-prio-${goal.priority.toLowerCase()}`, { 'is-overdue-card': goal.isOverdue && goal.status !== 'COMPLETED' }]"
              draggable="true"
              @dragstart="onDragStart($event, goal)"
            >
              <div class="kanban-card-top">
                <span class="cat-tag" :class="getCategoryTagClass(goal.category)">
                  {{ getCategoryLabel(goal.category) }}
                </span>
                <span class="type-tag" :class="getTypeTagClass(goal.goalType)">
                  {{ getTypeLabel(goal.goalType) }}
                </span>
              </div>

              <router-link :to="'/goals/' + goal.id" class="kanban-card-title">
                {{ goal.title }}
              </router-link>

              <p v-if="goal.description" class="kanban-card-desc">
                {{ goal.description }}
              </p>

              <div class="kanban-progress">
                <div class="kanban-progress-row">
                  <span v-if="goal.goalType === 'NUMERIC'" class="kanban-metric">
                    🎯 {{ goal.currentValue || 0 }} / {{ goal.targetValue || 0 }} {{ goal.unit || '' }}
                  </span>
                  <span v-else-if="goal.goalType === 'PERCENTAGE'" class="kanban-metric">
                    🎚️ {{ goal.currentValue || 0 }}%
                  </span>
                  <span v-else-if="goal.goalType === 'TASK_BASED'" class="kanban-metric">
                    📋 Linked tasks
                  </span>
                  <span v-else class="kanban-metric">
                    🏁 {{ goal.completedMilestones }}/{{ goal.totalMilestones }}
                  </span>
                  <span class="kanban-pct">{{ goal.progressPercentage }}%</span>
                </div>
                <el-progress
                  :percentage="goal.progressPercentage"
                  :show-text="false"
                  :stroke-width="6"
                  :color="getProgressColor(goal.progressPercentage)"
                />
              </div>

              <div class="kanban-card-footer">
                <span v-if="goal.targetDate" class="kanban-due" :class="{ 'is-overdue': goal.isOverdue && goal.status !== 'COMPLETED' }">
                  Due: {{ goal.targetDate }}
                </span>
                <span v-else class="kanban-due-empty" />

                <div class="kanban-card-actions">
                  <button type="button" class="kanban-icon-btn" title="Update progress" @click.stop="openProgressModal(goal)">
                    <el-icon><CircleCheckFilled /></el-icon>
                  </button>
                  <button type="button" class="kanban-icon-btn" title="Edit" @click.stop="openEditModal(goal)">
                    <el-icon><Edit /></el-icon>
                  </button>
                </div>
              </div>
            </div>

            <div v-if="goalsByStatus(col.status).length === 0" class="kanban-empty">
              Drag here or click + to add
            </div>
          </div>
        </div>
      </div>

      <div v-else-if="goalStore.goals.length === 0" class="empty-goals-box">
        <div class="empty-icon">🎯</div>
        <h3 class="empty-title">No goals yet</h3>
        <p class="empty-desc">
          Set meaningful goals across career, learning, finance, and health to start tracking your progress.
        </p>
        <div class="empty-action">
          <el-button type="primary" :icon="Plus" @click="openCreateModal()">
            Create Your First Goal
          </el-button>
        </div>
      </div>

      <div v-else class="goal-cards-grid">
        <div
          v-for="goal in goalStore.goals"
          :key="goal.id"
          class="goal-card"
          :class="{ 'goal-completed': goal.status === 'COMPLETED' || goal.status === 'CANCELLED' }"
        >
          <div class="card-inner-top">
            <!-- Badges Row -->
            <div class="tags-row">
              <span class="cat-tag" :class="getCategoryTagClass(goal.category)">
                {{ getCategoryLabel(goal.category) }}
              </span>

              <span class="type-tag" :class="getTypeTagClass(goal.goalType)">
                {{ getTypeLabel(goal.goalType) }}
              </span>

              <span class="status-tag" :class="getStatusTagClass(goal.status)">
                {{ getStatusLabel(goal.status) }}
              </span>
            </div>

            <!-- Title & Description -->
            <div class="card-title-group">
              <router-link :to="'/goals/' + goal.id" class="goal-card-title">
                {{ goal.title }}
              </router-link>
              <p v-if="goal.description" class="goal-card-desc">
                {{ goal.description }}
              </p>
            </div>

            <!-- Progress Bar -->
            <div class="progress-wrap">
              <div class="progress-top">
                <span class="progress-label">{{ getProgressTypeLabel(goal.goalType) }}</span>
                <span class="progress-pct">{{ goal.progressPercentage }}%</span>
              </div>
              <el-progress
                :percentage="goal.progressPercentage"
                :show-text="false"
                :stroke-width="8"
                :color="getProgressColor(goal.progressPercentage)"
              />
              <div class="progress-meta">
                <span v-if="goal.goalType === 'NUMERIC'" class="meta-highlight">
                  🎯 {{ goal.currentValue || 0 }} / {{ goal.targetValue || 0 }} {{ goal.unit || '' }}
                </span>
                <span v-else-if="goal.goalType === 'PERCENTAGE'" class="meta-highlight">
                  🎚️ {{ goal.currentValue || 0 }}% completed
                </span>
                <span v-else-if="goal.goalType === 'TASK_BASED'" class="meta-highlight">
                  📋 By linked tasks
                </span>
                <span v-else class="meta-highlight">
                  🏁 {{ goal.completedMilestones }}/{{ goal.totalMilestones }} milestones
                </span>

                <span v-if="goal.targetDate" :class="{ 'meta-overdue': goal.isOverdue }">
                  Due: {{ goal.targetDate }}
                </span>
              </div>

              <!-- Quick Progress Adjustment Row on Card -->
              <div class="card-quick-adjust-bar">
                <template v-if="goal.goalType === 'NUMERIC'">
                  <div class="quick-step-buttons">
                    <span class="adjust-label">Update:</span>
                    <button type="button" class="mini-step-btn" title="Decrease by 1" @click.stop="quickAdjustNumeric(goal, -1)">-1</button>
                    <button type="button" class="mini-step-btn" title="Increase by 1" @click.stop="quickAdjustNumeric(goal, 1)">+1</button>
                    <button type="button" class="mini-step-btn" title="Increase by 5" @click.stop="quickAdjustNumeric(goal, 5)">+5</button>
                  </div>
                  <button type="button" class="adjust-open-pill" @click.stop="openProgressModal(goal)">
                    ⚡ Adjust
                  </button>
                </template>

                <template v-else-if="goal.goalType === 'PERCENTAGE'">
                  <div class="quick-step-buttons">
                    <span class="adjust-label">Set %:</span>
                    <button type="button" class="mini-step-btn" :class="{ active: (goal.currentValue || 0) === 25 }" @click.stop="quickAdjustPercentage(goal, 25)">25%</button>
                    <button type="button" class="mini-step-btn" :class="{ active: (goal.currentValue || 0) === 50 }" @click.stop="quickAdjustPercentage(goal, 50)">50%</button>
                    <button type="button" class="mini-step-btn" :class="{ active: (goal.currentValue || 0) === 100 }" @click.stop="quickAdjustPercentage(goal, 100)">100%</button>
                  </div>
                  <button type="button" class="adjust-open-pill" @click.stop="openProgressModal(goal)">
                    ⚡ Adjust %
                  </button>
                </template>

                <template v-else-if="goal.goalType === 'MILESTONE'">
                  <button type="button" class="adjust-open-pill full" @click.stop="openProgressModal(goal)">
                    🏁 Check Milestones ({{ goal.completedMilestones }}/{{ goal.totalMilestones }})
                  </button>
                </template>

                <template v-else>
                  <router-link :to="'/goals/' + goal.id" class="adjust-open-pill full">
                    📋 Manage Linked Tasks
                  </router-link>
                </template>
              </div>
            </div>
          </div>

          <!-- Footer Actions -->
          <div class="card-footer-row">
            <router-link :to="'/goals/' + goal.id" class="detail-link">
              <span>View Details</span>
              <el-icon><ArrowRight /></el-icon>
            </router-link>

            <div class="action-buttons">
              <el-button circle size="small" text title="Update progress" @click="openProgressModal(goal)">
                <el-icon><CircleCheckFilled /></el-icon>
              </el-button>

              <el-button circle size="small" text title="Edit" @click="openEditModal(goal)">
                <el-icon><Edit /></el-icon>
              </el-button>

              <el-popconfirm
                title="Delete this goal? (Linked tasks and habits will not be deleted)"
                confirm-button-text="Delete"
                cancel-button-text="Cancel"
                confirm-button-type="danger"
                @confirm="goalStore.deleteGoal(goal.id)"
              >
                <template #reference>
                  <el-button circle size="small" text type="danger" title="Delete">
                    <el-icon><Delete /></el-icon>
                  </el-button>
                </template>
              </el-popconfirm>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Progress Adjustment Dialog -->
    <el-dialog
      v-model="isProgressModalOpen"
      title="⚡ Update Goal Progress"
      width="480px"
      destroy-on-close
    >
      <div v-if="adjustingGoal" class="adjust-modal-content">
        <div class="adjust-goal-header">
          <div class="adjust-title-box">
            <h3 class="adjust-goal-title">{{ adjustingGoal.title }}</h3>
            <span class="type-tag" :class="getTypeTagClass(adjustingGoal.goalType)">
              {{ getTypeLabel(adjustingGoal.goalType) }}
            </span>
          </div>
          <p v-if="adjustingGoal.description" class="adjust-goal-desc">{{ adjustingGoal.description }}</p>
        </div>

        <!-- Live Progress Preview -->
        <div class="adjust-preview-box">
          <div class="preview-top">
            <span class="preview-label">Estimated Progress</span>
            <span class="preview-pct">{{ previewProgressPercentage }}%</span>
          </div>
          <el-progress
            :percentage="previewProgressPercentage"
            :show-text="false"
            :stroke-width="10"
            :color="getProgressColor(previewProgressPercentage)"
          />
        </div>

        <!-- NUMERIC Progress Controls -->
        <div v-if="adjustingGoal.goalType === 'NUMERIC'" class="adjust-controls-section">
          <div class="numeric-adjust-card">
            <div class="numeric-main-row">
              <span class="num-label">Current value:</span>
              <div class="number-stepper">
                <el-button size="default" @click="adjustValue = Math.max(0, adjustValue - 1)">-</el-button>
                <el-input-number
                  v-model="adjustValue"
                  :min="0"
                  :step="1"
                  controls-position="right"
                  style="width: 140px"
                />
                <el-button size="default" @click="adjustValue = adjustValue + 1">+</el-button>
              </div>
              <span class="unit-tag">{{ adjustingGoal.unit || 'units' }}</span>
            </div>

            <div class="target-compare-text">
              Target: <strong>{{ adjustingGoal.targetValue || 0 }} {{ adjustingGoal.unit || '' }}</strong>
            </div>

            <div class="quick-add-chips">
              <span class="chips-title">Quick add:</span>
              <button type="button" class="quick-chip" @click="adjustValue = adjustValue + 1">+1</button>
              <button type="button" class="quick-chip" @click="adjustValue = adjustValue + 5">+5</button>
              <button type="button" class="quick-chip" @click="adjustValue = adjustValue + 10">+10</button>
              <button type="button" class="quick-chip" @click="adjustValue = adjustValue + 50">+50</button>
              <button type="button" class="quick-chip reset" @click="adjustValue = 0">Reset</button>
              <button
                v-if="adjustingGoal.targetValue"
                type="button"
                class="quick-chip max"
                @click="adjustValue = adjustingGoal.targetValue"
              >
                100%
              </button>
            </div>
          </div>
        </div>

        <!-- PERCENTAGE Progress Controls -->
        <div v-else-if="adjustingGoal.goalType === 'PERCENTAGE'" class="adjust-controls-section">
          <div class="percentage-adjust-card">
            <div class="pct-slider-wrap">
              <el-slider
                v-model="adjustValue"
                :min="0"
                :max="100"
                :step="1"
                :marks="{ 0: '0%', 25: '25%', 50: '50%', 75: '75%', 100: '100%' }"
              />
            </div>

            <div class="quick-add-chips">
              <span class="chips-title">Quick set:</span>
              <button type="button" class="quick-chip" @click="adjustValue = 0">0%</button>
              <button type="button" class="quick-chip" @click="adjustValue = 25">25%</button>
              <button type="button" class="quick-chip" @click="adjustValue = 50">50%</button>
              <button type="button" class="quick-chip" @click="adjustValue = 75">75%</button>
              <button type="button" class="quick-chip max" @click="adjustValue = 100">100% 🎉</button>
            </div>
          </div>
        </div>

        <!-- MILESTONE Progress Controls -->
        <div v-else-if="adjustingGoal.goalType === 'MILESTONE'" class="adjust-controls-section">
          <div class="milestone-adjust-list">
            <div v-if="!adjustingGoal.milestones || adjustingGoal.milestones.length === 0" class="empty-m-note">
              This goal has no milestones yet. Open details to add milestones!
            </div>
            <div
              v-for="m in adjustingGoal.milestones"
              :key="m.id"
              class="modal-milestone-row"
              :class="{ done: m.status === 'COMPLETED' }"
              @click="toggleModalMilestone(m)"
            >
              <div class="m-checkbox" :class="{ checked: m.status === 'COMPLETED' }">
                <span v-if="m.status === 'COMPLETED'">✓</span>
              </div>
              <span class="m-title" :class="{ strike: m.status === 'COMPLETED' }">{{ m.title }}</span>
            </div>
          </div>
        </div>

        <!-- Status selector in modal -->
        <div class="adjust-status-row">
          <label class="status-label">Goal status:</label>
          <el-select v-model="adjustStatus" size="default" style="width: 170px">
            <el-option label="Not Started" value="NOT_STARTED" />
            <el-option label="In Progress" value="IN_PROGRESS" />
            <el-option label="Completed" value="COMPLETED" />
            <el-option label="Cancelled" value="CANCELLED" />
          </el-select>
        </div>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="isProgressModalOpen = false">Close</el-button>
          <el-button type="primary" :loading="isUpdatingProgress" @click="handleSaveProgressModal">
            Save Progress
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- Create / Edit Goal Modal -->
    <el-dialog
      v-model="isModalOpen"
      :title="isEditMode ? 'Edit Goal' : 'Create Goal'"
      width="580px"
      destroy-on-close
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-position="top">
        <el-form-item label="Goal Title" prop="title">
          <el-input v-model="formData.title" placeholder="e.g., Score IELTS 7.0, Save $5,000, Run 100 km..." />
        </el-form-item>

        <el-form-item label="Description" prop="description">
          <el-input v-model="formData.description" type="textarea" :rows="2" placeholder="Purpose, motivation, and completion criteria..." />
        </el-form-item>

        <!-- Goal Type Selector -->
        <el-form-item label="Goal Type & Progress Tracking" prop="goalType">
          <div class="goal-type-grid">
            <div
              class="goal-type-card"
              :class="{ active: formData.goalType === 'MILESTONE' }"
              @click="formData.goalType = 'MILESTONE'"
            >
              <div class="type-icon">🏁</div>
              <div class="type-text">
                <div class="type-title">Milestones</div>
                <div class="type-desc">Checklist of key steps</div>
              </div>
            </div>

            <div
              class="goal-type-card"
              :class="{ active: formData.goalType === 'NUMERIC' }"
              @click="formData.goalType = 'NUMERIC'"
            >
              <div class="type-icon">📊</div>
              <div class="type-text">
                <div class="type-title">Numeric Target</div>
                <div class="type-desc">Measure by number (money, km, books, kg...)</div>
              </div>
            </div>

            <div
              class="goal-type-card"
              :class="{ active: formData.goalType === 'PERCENTAGE' }"
              @click="formData.goalType = 'PERCENTAGE'"
            >
              <div class="type-icon">🎚️</div>
              <div class="type-text">
                <div class="type-title">Percentage (0-100%)</div>
                <div class="type-desc">Manually adjust completion percentage</div>
              </div>
            </div>

            <div
              class="goal-type-card"
              :class="{ active: formData.goalType === 'TASK_BASED' }"
              @click="formData.goalType = 'TASK_BASED'"
            >
              <div class="type-icon">📋</div>
              <div class="type-text">
                <div class="type-title">Linked Tasks</div>
                <div class="type-desc">Auto-calculated from completed tasks</div>
              </div>
            </div>
          </div>
        </el-form-item>

        <!-- Conditional fields for NUMERIC type -->
        <div v-if="formData.goalType === 'NUMERIC'" class="form-row-3 numeric-setup-box">
          <el-form-item label="Target Value" prop="targetValue">
            <el-input-number
              v-model="formData.targetValue"
              :min="1"
              :step="1"
              style="width: 100%"
              placeholder="e.g., 100"
            />
          </el-form-item>

          <el-form-item label="Current Value" prop="currentValue">
            <el-input-number
              v-model="formData.currentValue"
              :min="0"
              :step="1"
              style="width: 100%"
              placeholder="e.g., 0"
            />
          </el-form-item>

          <el-form-item label="Unit" prop="unit">
            <el-input
              v-model="formData.unit"
              placeholder="km, books, USD, kg..."
            />
          </el-form-item>
        </div>

        <!-- Conditional fields for PERCENTAGE type -->
        <div v-else-if="formData.goalType === 'PERCENTAGE'" class="percentage-setup-box">
          <el-form-item label="Current Progress (%)">
            <div class="slider-with-input">
              <el-slider
                v-model="formData.currentValue"
                :min="0"
                :max="100"
                :step="1"
                show-input
              />
            </div>
          </el-form-item>
        </div>

        <div class="form-row-2">
          <el-form-item label="Category" prop="category">
            <el-select v-model="formData.category" class="w-full">
              <el-option label="💼 Career" value="CAREER" />
              <el-option label="📚 Learning" value="LEARNING" />
              <el-option label="💰 Finance" value="FINANCE" />
              <el-option label="💪 Health" value="HEALTH" />
              <el-option label="🌱 Personal" value="PERSONAL" />
              <el-option label="✨ Other" value="OTHER" />
            </el-select>
          </el-form-item>

          <el-form-item label="Priority" prop="priority">
            <el-select v-model="formData.priority" class="w-full">
              <el-option label="🔴 High" value="HIGH" />
              <el-option label="🟡 Medium" value="MEDIUM" />
              <el-option label="⚪ Low" value="LOW" />
            </el-select>
          </el-form-item>
        </div>

        <div class="form-row-2">
          <el-form-item label="Start Date" prop="startDate">
            <el-date-picker
              v-model="formData.startDate"
              type="date"
              placeholder="Select start date"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              style="width: 100%"
            />
          </el-form-item>

          <el-form-item label="Target Date" prop="targetDate">
            <el-date-picker
              v-model="formData.targetDate"
              type="date"
              placeholder="Select target date"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              style="width: 100%"
            />
          </el-form-item>
        </div>

        <div v-if="isEditMode" class="form-row-2">
          <el-form-item label="Status" prop="status">
            <el-select v-model="formData.status" class="w-full">
              <el-option label="Not Started" value="NOT_STARTED" />
              <el-option label="In Progress" value="IN_PROGRESS" />
              <el-option label="Completed" value="COMPLETED" />
              <el-option label="Cancelled" value="CANCELLED" />
            </el-select>
          </el-form-item>
        </div>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="isModalOpen = false">Cancel</el-button>
          <el-button type="primary" :loading="isSaving" @click="handleSaveGoal">
            {{ isEditMode ? 'Save Changes' : 'Create Goal' }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import {
  Plus,
  CircleCheckFilled,
  ArrowRight,
  Edit,
  Delete
} from '@element-plus/icons-vue'
import { useGoalStore } from '@/stores/goal'
import type { Goal, GoalRequest, GoalCategory, GoalStatus, GoalType, Milestone } from '@/types/goal'
import type { FormInstance, FormRules } from 'element-plus'

const goalStore = useGoalStore()

const STORAGE_KEY = 'lifeos_goals_display_mode'
const displayMode = ref<'grid' | 'kanban'>(
  (localStorage.getItem(STORAGE_KEY) as 'grid' | 'kanban') || 'grid'
)

function setDisplayMode(mode: 'grid' | 'kanban') {
  displayMode.value = mode
  localStorage.setItem(STORAGE_KEY, mode)
}

const kanbanColumns: { status: GoalStatus; label: string; dotClass: string }[] = [
  { status: 'NOT_STARTED', label: 'Not Started', dotClass: 'dot-slate' },
  { status: 'IN_PROGRESS', label: 'In Progress', dotClass: 'dot-amber' },
  { status: 'COMPLETED', label: 'Completed', dotClass: 'dot-green' }
]

const dragOverStatus = ref<GoalStatus | null>(null)
const draggedGoalId = ref<string | null>(null)

function goalsByStatus(status: GoalStatus) {
  return goalStore.goals.filter(g => g.status === status)
}

function onDragStart(e: DragEvent, goal: Goal) {
  draggedGoalId.value = goal.id
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', goal.id)
  }
}

async function onDropGoal(e: DragEvent, targetStatus: GoalStatus) {
  dragOverStatus.value = null
  const goalId = draggedGoalId.value || e.dataTransfer?.getData('text/plain')
  draggedGoalId.value = null
  if (!goalId) return
  const goal = goalStore.goals.find(g => g.id === goalId)
  if (!goal || goal.status === targetStatus) return
  await goalStore.updateGoal(goalId, {
    title: goal.title,
    description: goal.description,
    category: goal.category,
    priority: goal.priority,
    status: targetStatus,
    goalType: goal.goalType,
    targetValue: goal.targetValue,
    currentValue: goal.currentValue,
    unit: goal.unit,
    startDate: goal.startDate,
    targetDate: goal.targetDate
  })
}

const categories = [
  { key: 'ALL', label: 'All', icon: '🌐' },
  { key: 'CAREER', label: 'Career', icon: '💼' },
  { key: 'LEARNING', label: 'Learning', icon: '📚' },
  { key: 'FINANCE', label: 'Finance', icon: '💰' },
  { key: 'HEALTH', label: 'Health', icon: '💪' },
  { key: 'PERSONAL', label: 'Personal', icon: '🌱' },
  { key: 'OTHER', label: 'Other', icon: '✨' }
]

const isModalOpen = ref(false)
const isEditMode = ref(false)
const currentGoalId = ref<string | null>(null)
const isSaving = ref(false)
const formRef = ref<FormInstance>()

const formData = reactive<GoalRequest>({
  title: '',
  description: '',
  category: 'PERSONAL',
  priority: 'MEDIUM',
  status: 'NOT_STARTED',
  goalType: 'MILESTONE',
  targetValue: 100,
  currentValue: 0,
  unit: '',
  startDate: new Date().toISOString().substring(0, 10),
  targetDate: undefined
})

const formRules: FormRules = {
  title: [{ required: true, message: 'Please enter a goal title', trigger: 'blur' }]
}

// Quick Progress Adjuster Modal State
const isProgressModalOpen = ref(false)
const adjustingGoal = ref<Goal | null>(null)
const adjustValue = ref<number>(0)
const adjustStatus = ref<GoalStatus>('IN_PROGRESS')
const isUpdatingProgress = ref(false)

const previewProgressPercentage = computed(() => {
  if (!adjustingGoal.value) return 0
  const type = adjustingGoal.value.goalType || 'MILESTONE'
  if (type === 'NUMERIC') {
    const target = adjustingGoal.value.targetValue || 0
    if (target <= 0) return 0
    return Math.min(100, Math.max(0, Math.round(((adjustValue.value || 0) / target) * 1000) / 10))
  }
  if (type === 'PERCENTAGE') {
    return Math.min(100, Math.max(0, Math.round((adjustValue.value || 0) * 10) / 10))
  }
  if (type === 'MILESTONE') {
    const ms = adjustingGoal.value.milestones || []
    if (ms.length === 0) return 0
    const comp = ms.filter(m => m.status === 'COMPLETED').length
    return Math.round((comp / ms.length) * 1000) / 10
  }
  return adjustingGoal.value.progressPercentage || 0
})

function filterByCategory(cat: GoalCategory | 'ALL') {
  goalStore.selectedCategory = cat
  goalStore.fetchGoals()
}

function getCategoryLabel(category: GoalCategory) {
  switch (category) {
    case 'CAREER': return '💼 Career'
    case 'LEARNING': return '📚 Learning'
    case 'FINANCE': return '💰 Finance'
    case 'HEALTH': return '💪 Health'
    case 'PERSONAL': return '🌱 Personal'
    case 'OTHER': return '✨ Other'
  }
}

function getCategoryTagClass(category: GoalCategory) {
  switch (category) {
    case 'CAREER': return 'tag-career'
    case 'LEARNING': return 'tag-learning'
    case 'FINANCE': return 'tag-finance'
    case 'HEALTH': return 'tag-health'
    case 'PERSONAL': return 'tag-personal'
    case 'OTHER': return 'tag-other'
  }
}

function getTypeLabel(type?: GoalType) {
  switch (type) {
    case 'NUMERIC': return '📊 Numeric'
    case 'PERCENTAGE': return '🎚️ Percentage'
    case 'TASK_BASED': return '📋 Task-Based'
    case 'MILESTONE':
    default: return '🏁 Milestone'
  }
}

function getTypeTagClass(type?: GoalType) {
  switch (type) {
    case 'NUMERIC': return 'type-numeric'
    case 'PERCENTAGE': return 'type-percentage'
    case 'TASK_BASED': return 'type-task'
    case 'MILESTONE':
    default: return 'type-milestone'
  }
}

function getProgressTypeLabel(type?: GoalType) {
  switch (type) {
    case 'NUMERIC': return 'Numeric Progress'
    case 'PERCENTAGE': return 'Completion Progress'
    case 'TASK_BASED': return 'Task Progress'
    case 'MILESTONE':
    default: return 'Milestone Progress'
  }
}

function getStatusLabel(status: GoalStatus) {
  switch (status) {
    case 'NOT_STARTED': return 'Not Started'
    case 'IN_PROGRESS': return 'In Progress'
    case 'COMPLETED': return 'Completed'
    case 'CANCELLED': return 'Cancelled'
  }
}

function getStatusTagClass(status: GoalStatus) {
  switch (status) {
    case 'NOT_STARTED': return 'status-not-started'
    case 'IN_PROGRESS': return 'status-in-progress'
    case 'COMPLETED': return 'status-completed'
    case 'CANCELLED': return 'status-cancelled'
  }
}

function getProgressColor(pct: number) {
  if (pct >= 100) return 'var(--color-success)'
  if (pct >= 50) return 'var(--color-info)'
  return 'var(--color-warning)'
}

async function quickAdjustNumeric(goal: Goal, delta: number) {
  const nextVal = Math.max(0, (goal.currentValue || 0) + delta)
  await goalStore.updateProgress(goal.id, nextVal)
}

async function quickAdjustPercentage(goal: Goal, targetPct: number) {
  await goalStore.updateProgress(goal.id, targetPct)
}

function openProgressModal(goal: Goal) {
  adjustingGoal.value = goal
  adjustValue.value = goal.currentValue || 0
  adjustStatus.value = goal.status
  isProgressModalOpen.value = true
}

async function handleSaveProgressModal() {
  if (!adjustingGoal.value) return
  isUpdatingProgress.value = true
  try {
    await goalStore.updateProgress(adjustingGoal.value.id, adjustValue.value, adjustStatus.value)
    isProgressModalOpen.value = false
  } finally {
    isUpdatingProgress.value = false
  }
}

async function toggleModalMilestone(m: Milestone) {
  if (!adjustingGoal.value) return
  const nextStatus = m.status === 'COMPLETED' ? 'TODO' : 'COMPLETED'
  await goalStore.updateMilestone(adjustingGoal.value.id, m.id, {
    title: m.title,
    description: m.description,
    dueDate: m.dueDate,
    status: nextStatus,
    displayOrder: m.displayOrder
  })
  const updated = goalStore.goals.find(g => g.id === adjustingGoal.value?.id)
  if (updated) {
    adjustingGoal.value = updated
  }
}

function openCreateModal(defaultStatus: GoalStatus = 'NOT_STARTED') {
  isEditMode.value = false
  currentGoalId.value = null
  Object.assign(formData, {
    title: '',
    description: '',
    category: 'PERSONAL',
    priority: 'MEDIUM',
    status: defaultStatus,
    goalType: 'MILESTONE',
    targetValue: 100,
    currentValue: 0,
    unit: '',
    startDate: new Date().toISOString().substring(0, 10),
    targetDate: undefined
  })
  isModalOpen.value = true
}

function openEditModal(goal: Goal) {
  isEditMode.value = true
  currentGoalId.value = goal.id
  Object.assign(formData, {
    title: goal.title,
    description: goal.description || '',
    category: goal.category,
    priority: goal.priority,
    status: goal.status,
    goalType: goal.goalType || 'MILESTONE',
    targetValue: goal.targetValue || 0,
    currentValue: goal.currentValue || 0,
    unit: goal.unit || '',
    startDate: goal.startDate,
    targetDate: goal.targetDate
  })
  isModalOpen.value = true
}

async function handleSaveGoal() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    isSaving.value = true
    try {
      if (isEditMode.value && currentGoalId.value) {
        await goalStore.updateGoal(currentGoalId.value, formData)
      } else {
        await goalStore.createGoal(formData)
      }
      isModalOpen.value = false
    } finally {
      isSaving.value = false
    }
  })
}

onMounted(() => {
  goalStore.fetchGoals()
  goalStore.fetchStatistics()
})
</script>

<style scoped lang="scss">
.goals-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
  max-width: 100%;
  width: 100%;

  .w-full {
    width: 100%;
  }

  /* Header Section */
  .page-top-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;

    .title-group {
      .page-title {
        font-size: 1.5rem;
        font-weight: 800;
        letter-spacing: -0.02em;
        color: var(--app-text);
        display: flex;
        align-items: center;
        gap: 8px;

        .lifeos-pill {
          font-size: 0.6875rem;
          font-weight: 700;
          padding: 2px 8px;
          border-radius: 9999px;
          background: rgba(99, 102, 241, 0.15);
          color: var(--color-info);
          letter-spacing: 0.04em;
        }
      }

      .page-subtitle {
        font-size: 0.875rem;
        color: var(--app-text-muted);
        margin-top: 4px;
        line-height: 1.4;
      }
    }

    @media (max-width: 640px) {
      flex-direction: column;
      align-items: flex-start;

      .title-group {
        width: 100%;
      }

      .action-group {
        width: 100%;

        .el-button {
          width: 100%;
        }
      }
    }
  }

  /* Statistics Cards */
  .stats-row {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 14px;
    width: 100%;
    min-width: 0;

    @media (max-width: 1024px) {
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
    }

    @media (max-width: 640px) {
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;

      .stat-box {
        padding: 12px 10px !important;

        .stat-top {
          .stat-label {
            font-size: 0.6875rem !important;
          }

          .stat-icon-wrap {
            width: 26px !important;
            height: 26px !important;
            font-size: 0.8125rem !important;
          }
        }

        .stat-main {
          margin-top: 6px !important;

          .stat-val-row {
            .stat-value {
              font-size: 1.1875rem !important;
            }
            .stat-unit {
              font-size: 0.6875rem !important;
            }
          }

          .stat-hint,
          .stat-alert-text {
            font-size: 0.6875rem !important;
          }
        }
      }
    }

    .stat-box {
      background: var(--app-card-bg);
      border: 1px solid var(--app-card-border);
      border-radius: 12px;
      padding: 16px;
      box-shadow: none;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;

      &:hover {
        border-color: rgba(16, 185, 129, 0.4);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
      }

      &.has-overdue {
        border-color: rgba(239, 68, 68, 0.4);
        background: rgba(239, 68, 68, 0.04);
      }

      .stat-top {
        display: flex;
        align-items: center;
        justify-content: space-between;

        .stat-label {
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--app-text-muted);
        }

        .stat-icon-wrap {
          width: 30px;
          height: 30px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1rem;
          transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);

          &.blue { background: rgba(59, 130, 246, 0.12); color: var(--color-primary); }
          &.amber { background: rgba(245, 158, 11, 0.12); color: var(--color-warning); }
          &.red { background: rgba(239, 68, 68, 0.12); color: var(--color-danger); }
          &.green { background: rgba(16, 185, 129, 0.12); color: var(--color-success); }
        }
      }

      .stat-main {
        margin-top: 8px;
        display: flex;
        align-items: baseline;
        gap: 6px;

        .stat-num {
          font-size: 1.5rem;
          font-weight: 800;
          color: var(--app-text);

          &.amber { color: var(--color-warning); }
          &.red { color: var(--color-danger); }
          &.green { color: var(--color-success); }
        }

        .stat-unit {
          font-size: 0.75rem;
          color: var(--app-text-muted);
        }

        .stat-alert-text {
          font-size: 0.75rem;
          color: var(--color-danger);
          font-weight: 700;
        }
      }
    }
  }

  /* Category Chips Bar */
  .category-chips-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    overflow-x: auto;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    flex-wrap: nowrap;
    -webkit-overflow-scrolling: touch;
    padding-bottom: 6px;

    &::-webkit-scrollbar {
      height: 4px;
    }
    &::-webkit-scrollbar-thumb {
      background: var(--app-card-border);
      border-radius: 4px;
    }

    .cat-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 7px 14px;
      border-radius: 10px;
      font-size: 0.8125rem;
      font-weight: 500;
      white-space: nowrap;
      cursor: pointer;
      background: var(--app-card-bg);
      border: 1px solid var(--app-card-border);
      color: var(--app-text);
      transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);

      &:hover {
        background: rgba(0, 0, 0, 0.03);
      }

      &:active {
        transform: scale(0.95);
      }

      &.active {
        background: var(--color-info);
        border-color: var(--color-info);
        color: #FFFFFF;
        font-weight: 700;
        box-shadow: 0 2px 6px rgba(99, 102, 241, 0.35);
      }

      .cat-icon {
        font-size: 0.9375rem;
      }
    }
  }

  /* Goals Content Area */
  .goals-content-area {
    .loading-state {
      padding: 48px 0;
      display: flex;
      justify-content: center;
    }

    .empty-goals-box {
      background: var(--app-card-bg);
      border: 1px solid var(--app-card-border);
      border-radius: 14px;
      padding: 48px 24px;
      text-align: center;

      .empty-icon {
        font-size: 2.5rem;
        margin-bottom: 12px;
      }

      .empty-title {
        font-size: 1.0625rem;
        font-weight: 700;
        color: var(--app-text);
      }

      .empty-desc {
        font-size: 0.875rem;
        color: var(--app-text-muted);
        max-width: 420px;
        margin: 6px auto 0;
      }

      .empty-action {
        margin-top: 18px;
      }
    }

    .goal-cards-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;

      @media (max-width: 1100px) {
        grid-template-columns: repeat(2, 1fr);
      }

      @media (max-width: 680px) {
        grid-template-columns: 1fr;
      }

      .goal-card {
        background: var(--app-card-bg);
        border: 1px solid var(--app-card-border);
        border-radius: 12px;
        padding: 16px 18px;
        box-shadow: none;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 14px;
        transition: border-color 0.15s ease, box-shadow 0.15s ease;

        &:hover {
          border-color: rgba(99, 102, 241, 0.4);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
        }

        &.goal-completed {
          opacity: 0.72;
        }

        .card-inner-top {
          display: flex;
          flex-direction: column;
          gap: 12px;

          .tags-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;

            .cat-tag {
              font-size: 0.6875rem;
              font-weight: 700;
              padding: 2px 8px;
              border-radius: 6px;

              &.tag-career { background: rgba(59, 130, 246, 0.12); color: #2563EB; }
              &.tag-learning { background: rgba(147, 51, 234, 0.12); color: #7C3AED; }
              &.tag-finance { background: rgba(16, 185, 129, 0.12); color: var(--color-primary-hover); }
              &.tag-health { background: rgba(244, 63, 94, 0.12); color: #E11D48; }
              &.tag-personal { background: rgba(245, 158, 11, 0.12); color: #D97706; }
              &.tag-other { background: rgba(107, 114, 128, 0.12); color: #4B5563; }
            }

            .type-tag {
              font-size: 0.6875rem;
              font-weight: 600;
              padding: 2px 7px;
              border-radius: 6px;

              &.type-milestone { background: rgba(99, 102, 241, 0.12); color: var(--color-info); }
              &.type-numeric { background: rgba(16, 185, 129, 0.12); color: var(--color-primary-hover); }
              &.type-percentage { background: rgba(245, 158, 11, 0.12); color: #D97706; }
              &.type-task { background: rgba(14, 165, 233, 0.12); color: #0284C7; }
            }

            .status-tag {
              font-size: 0.6875rem;
              font-weight: 600;
              padding: 2px 7px;
              border-radius: 6px;

              &.status-not-started { background: rgba(107, 114, 128, 0.1); color: var(--app-text-muted); }
              &.status-in-progress { background: rgba(245, 158, 11, 0.15); color: #D97706; }
              &.status-completed { background: rgba(16, 185, 129, 0.15); color: var(--color-primary-hover); font-weight: 700; }
              &.status-cancelled { background: rgba(239, 68, 68, 0.12); color: #DC2626; }
            }
          }

          .card-title-group {
            .goal-card-title {
              font-size: 1rem;
              font-weight: 700;
              color: var(--app-text);
              text-decoration: none;
              line-height: 1.4;
              display: -webkit-box;
              -webkit-line-clamp: 2;
              -webkit-box-orient: vertical;
              overflow: hidden;
              transition: color 0.2s;

              &:hover {
                color: var(--color-info);
              }
            }

            .goal-card-desc {
              font-size: 0.75rem;
              color: var(--app-text-muted);
              margin-top: 4px;
              line-height: 1.4;
              display: -webkit-box;
              -webkit-line-clamp: 2;
              -webkit-box-orient: vertical;
              overflow: hidden;
            }
          }

          .progress-wrap {
            display: flex;
            flex-direction: column;
            gap: 6px;
            padding-top: 4px;

            .progress-top {
              display: flex;
              align-items: center;
              justify-content: space-between;
              font-size: 0.75rem;

              .progress-label {
                color: var(--app-text-muted);
                font-weight: 500;
              }

              .progress-pct {
                font-weight: 700;
                color: var(--color-info);
              }
            }

            .progress-meta {
              display: flex;
              align-items: center;
              justify-content: space-between;
              font-size: 0.6875rem;
              color: var(--app-text-muted);

              .meta-highlight {
                font-weight: 600;
                color: var(--app-text);
              }

              .meta-overdue {
                color: var(--color-danger);
                font-weight: 700;
              }
            }

            /* Quick Progress Adjustment Row on Card */
            .card-quick-adjust-bar {
              margin-top: 4px;
              display: flex;
              align-items: center;
              justify-content: space-between;
              gap: 6px;
              padding: 5px 8px;
              border-radius: 8px;
              background: rgba(99, 102, 241, 0.05);
              border: 1px dashed rgba(99, 102, 241, 0.2);
              flex-wrap: wrap;

              .quick-step-buttons {
                display: flex;
                align-items: center;
                gap: 4px;

                .adjust-label {
                  font-size: 0.6875rem;
                  color: var(--app-text-muted);
                  font-weight: 500;
                  margin-right: 2px;
                }

                .mini-step-btn {
                  padding: 2px 7px;
                  font-size: 0.6875rem;
                  font-weight: 700;
                  border-radius: 6px;
                  background: var(--app-card-bg);
                  border: 1px solid var(--app-card-border);
                  color: var(--app-text);
                  cursor: pointer;
                  transition: all 0.15s;

                  &:hover {
                    background: var(--color-info);
                    border-color: var(--color-info);
                    color: #fff;
                  }

                  &.active {
                    background: var(--color-info);
                    border-color: var(--color-info);
                    color: #fff;
                  }
                }
              }

              .adjust-open-pill {
                padding: 3px 8px;
                font-size: 0.6875rem;
                font-weight: 600;
                border-radius: 6px;
                background: rgba(99, 102, 241, 0.1);
                color: var(--color-info);
                border: none;
                cursor: pointer;
                text-decoration: none;
                white-space: nowrap;
                transition: all 0.15s;

                &:hover {
                  background: var(--color-info);
                  color: #fff;
                }

                &.full {
                  width: 100%;
                  text-align: center;
                  padding: 4px 8px;
                }
              }
            }
          }
        }

        .card-footer-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: 10px;
          border-top: 1px solid var(--app-card-border);
          font-size: 0.75rem;

          .detail-link {
            font-weight: 700;
            color: var(--color-info);
            text-decoration: none;
            display: flex;
            align-items: center;
            gap: 4px;
            transition: gap 0.2s;

            &:hover {
              gap: 6px;
              text-decoration: underline;
            }
          }

          .action-buttons {
            display: flex;
            align-items: center;
            gap: 2px;
          }
        }
      }
    }
  }

  /* Form Layouts & Goal Type Cards */
  .goal-type-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
    width: 100%;

    @media (max-width: 540px) {
      grid-template-columns: 1fr;
    }

    .goal-type-card {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 10px 12px;
      border-radius: 10px;
      border: 1.5px solid var(--app-card-border);
      background: var(--app-card-bg);
      cursor: pointer;
      transition: all 0.2s;

      &:hover {
        border-color: rgba(99, 102, 241, 0.5);
        background: rgba(99, 102, 241, 0.02);
      }

      &.active {
        border-color: var(--color-info);
        background: rgba(99, 102, 241, 0.08);

        .type-title {
          color: var(--color-info);
          font-weight: 700;
        }
      }

      .type-icon {
        font-size: 1.25rem;
        line-height: 1;
        margin-top: 2px;
      }

      .type-text {
        .type-title {
          font-size: 0.8125rem;
          font-weight: 600;
          color: var(--app-text);
        }

        .type-desc {
          font-size: 0.6875rem;
          color: var(--app-text-muted);
          margin-top: 2px;
          line-height: 1.3;
        }
      }
    }
  }

  .form-row-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;

    @media (max-width: 640px) {
      grid-template-columns: 1fr;
    }
  }

  .form-row-3 {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 12px;

    @media (max-width: 640px) {
      grid-template-columns: 1fr;
    }
  }

  .numeric-setup-box,
  .percentage-setup-box {
    background: rgba(99, 102, 241, 0.04);
    border: 1px solid rgba(99, 102, 241, 0.15);
    border-radius: 10px;
    padding: 12px;
    margin-bottom: 16px;
  }

  .slider-with-input {
    padding: 0 10px;
  }

  /* Quick Progress Modal Content */
  .adjust-modal-content {
    display: flex;
    flex-direction: column;
    gap: 16px;

    .adjust-goal-header {
      .adjust-title-box {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;

        .adjust-goal-title {
          font-size: 1.0625rem;
          font-weight: 700;
          color: var(--app-text);
        }
      }

      .adjust-goal-desc {
        font-size: 0.75rem;
        color: var(--app-text-muted);
        margin-top: 4px;
      }
    }

    .adjust-preview-box {
      background: var(--app-card-bg);
      border: 1px solid var(--app-card-border);
      border-radius: 10px;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 6px;

      .preview-top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 0.8125rem;

        .preview-label {
          color: var(--app-text-muted);
          font-weight: 500;
        }

        .preview-pct {
          font-weight: 800;
          font-size: 1rem;
          color: var(--color-info);
        }
      }
    }

    .numeric-adjust-card,
    .percentage-adjust-card {
      background: var(--app-card-bg);
      border: 1px solid var(--app-card-border);
      border-radius: 10px;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 12px;

      .numeric-main-row {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;

        .num-label {
          font-size: 0.8125rem;
          font-weight: 600;
          color: var(--app-text);
        }

        .number-stepper {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .unit-tag {
          font-size: 0.8125rem;
          font-weight: 600;
          color: var(--color-info);
        }
      }

      .target-compare-text {
        font-size: 0.75rem;
        color: var(--app-text-muted);
      }

      .pct-slider-wrap {
        padding: 0 10px 10px;
      }
    }

    .quick-add-chips {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;

      .chips-title {
        font-size: 0.75rem;
        color: var(--app-text-muted);
        font-weight: 500;
      }

      .quick-chip {
        padding: 4px 10px;
        border-radius: 6px;
        border: 1px solid var(--app-card-border);
        background: var(--app-card-bg);
        color: var(--app-text);
        font-size: 0.75rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.15s;

        &:hover {
          border-color: var(--color-info);
          color: var(--color-info);
        }

        &.reset {
          background: rgba(239, 68, 68, 0.08);
          color: var(--color-danger);
          border-color: rgba(239, 68, 68, 0.2);
        }

        &.max {
          background: rgba(16, 185, 129, 0.08);
          color: var(--color-success);
          border-color: rgba(16, 185, 129, 0.2);
        }
      }
    }

    .milestone-adjust-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
      max-height: 200px;
      overflow-y: auto;

      .empty-m-note {
        font-size: 0.75rem;
        color: var(--app-text-muted);
        text-align: center;
        padding: 12px;
      }

      .modal-milestone-row {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 10px;
        border-radius: 8px;
        background: var(--app-card-bg);
        border: 1px solid var(--app-card-border);
        cursor: pointer;
        transition: all 0.15s;

        &:hover {
          border-color: var(--color-info);
        }

        &.done {
          background: rgba(16, 185, 129, 0.04);
          border-color: rgba(16, 185, 129, 0.3);
        }

        .m-checkbox {
          width: 18px;
          height: 18px;
          border-radius: 4px;
          border: 1.5px solid var(--app-card-border);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.6875rem;
          color: #fff;

          &.checked {
            background: var(--color-success);
            border-color: var(--color-success);
          }
        }

        .m-title {
          font-size: 0.8125rem;
          color: var(--app-text);

          &.strike {
            text-decoration: line-through;
            color: var(--app-text-muted);
          }
        }
      }
    }

    .adjust-status-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding-top: 8px;
      border-top: 1px solid var(--app-card-border);

      .status-label {
        font-size: 0.8125rem;
        font-weight: 600;
        color: var(--app-text);
      }
    }
  }

  .dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
  }
}
.inline-stats {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 10px 16px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 12px;
}
.stat-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 6px;
  .stat-label { font-size: 0.8rem; color: var(--color-text-secondary); }
  .stat-value { font-size: 0.95rem; font-weight: 700; color: var(--color-text-primary); }
}
.stat-sep { width: 1px; height: 16px; background: var(--color-border); }
.stat-dot { width: 7px; height: 7px; border-radius: 9999px; display: inline-block; }
.dot-amber { background: var(--color-warning); }
.dot-red { background: var(--color-danger); }
.dot-green { background: var(--color-success); }
.dot-slate { background: var(--color-text-muted); }

/* View Switcher */
.action-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.view-switcher {
  display: inline-flex;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 10px;
  padding: 3px;
  gap: 2px;
}

.switch-btn {
  border: none;
  background: transparent;
  padding: 5px 12px;
  border-radius: 7px;
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--color-text-secondary);
  cursor: pointer;
  transition: all 0.15s ease;
  &.active {
    background: var(--color-primary-soft);
    color: var(--color-primary);
    font-weight: 600;
  }
  &:hover:not(.active) {
    color: var(--color-text-primary);
  }
}

/* Kanban */
.kanban-board {
  display: grid;
  grid-template-columns: repeat(3, minmax(260px, 1fr));
  gap: 16px;
  overflow-x: auto;
  padding-bottom: 8px;
}

.kanban-col {
  background: #F6F6F3;
  border: 1px solid var(--color-border);
  border-radius: 14px;
  padding: 12px;
  min-height: 400px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition: background 0.15s ease, border-color 0.15s ease;

  &.col-in_progress {
    background: #F8F6F2;
    border-color: #EAE3D5;
    .col-count { background: #F1E6D2; color: #9E6B24; }
  }

  &.col-completed {
    background: #F2F6F2;
    border-color: #DDE8DD;
    .col-count { background: #E2EEE3; color: #3D6B44; }
  }

  &.is-drag-over {
    background: var(--color-primary-soft);
    border-color: var(--color-primary);
  }
}

.kanban-col-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 2px 4px;

  .col-title-group {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .col-dot {
    width: 8px;
    height: 8px;
    border-radius: 9999px;
    display: inline-block;
  }

  .col-title {
    font-size: 0.88rem;
    font-weight: 700;
    color: var(--color-text-primary);
  }

  .col-count {
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--color-text-secondary);
    background: var(--color-border);
    padding: 2px 8px;
    border-radius: 9999px;
  }
}

.col-add-btn {
  width: 26px;
  height: 26px;
  border-radius: 7px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--color-text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s ease;
  &:hover {
    background: var(--color-surface);
    border-color: var(--color-border);
    color: var(--color-text-primary);
  }
}

.kanban-cards {
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
}

.kanban-card {
  background: #ffffff;
  border: 1px solid var(--color-border);
  border-left: 3px solid var(--color-border);
  border-radius: 12px;
  padding: 12px 14px;
  cursor: grab;
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition: transform 0.15s ease, box-shadow 0.15s ease;

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(15, 23, 42, 0.06);
  }

  &:active {
    cursor: grabbing;
  }

  &.card-prio-high { border-left-color: var(--color-danger); }
  &.card-prio-medium { border-left-color: var(--color-warning); }
  &.card-prio-low { border-left-color: var(--color-primary); }
  &.is-overdue-card { border-left-color: var(--color-danger); }
}

.kanban-card-top {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.kanban-card-title {
  font-size: 0.92rem;
  font-weight: 600;
  color: var(--color-text-primary);
  text-decoration: none;
  line-height: 1.35;
  &:hover {
    color: var(--color-primary);
  }
}

.kanban-card-desc {
  font-size: 0.78rem;
  color: var(--color-text-secondary);
  line-height: 1.4;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.kanban-progress {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.kanban-progress-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.75rem;
}

.kanban-metric {
  color: var(--color-text-secondary);
  font-weight: 500;
}

.kanban-pct {
  color: var(--color-text-primary);
  font-weight: 700;
}

.kanban-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 6px;
  border-top: 1px solid var(--color-border);
}

.kanban-due {
  font-size: 0.74rem;
  color: var(--color-text-secondary);
  &.is-overdue {
    color: var(--color-danger);
    font-weight: 600;
  }
}

.kanban-due-empty {
  flex: 1;
}

.kanban-card-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.kanban-icon-btn {
  width: 26px;
  height: 26px;
  border-radius: 6px;
  border: none;
  background: transparent;
  color: var(--color-text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s ease;
  &:hover {
    background: var(--color-surface-secondary);
    color: var(--color-primary);
  }
}

.kanban-empty {
  text-align: center;
  padding: 28px 12px;
  font-size: 0.8rem;
  color: var(--color-text-muted);
  border: 1px dashed var(--color-border);
  border-radius: 10px;
}
</style>
