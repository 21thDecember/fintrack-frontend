<template>
  <div class="english-page">
    <div class="page-top-bar">
      <div class="title-group">
        <h1 class="page-title">Vocabulary & Review</h1>
      </div>
      <EnglishSubNav />
    </div>

    <el-tabs v-model="activeTab">
      <el-tab-pane :label="`Today's Review (${queue.length})`" name="review">
        <div class="review-stage">
          <div v-if="queue.length === 0" class="empty-review-card">
            <div class="text-4xl mb-3">🎉</div>
            <div class="font-bold text-lg text-slate-800">You've completed all due cards for today!</div>
            <el-button class="mt-5" type="primary" round @click="activeTab = 'bank'">View Vocabulary Bank</el-button>
          </div>

          <div v-else class="flashcard-wrapper">
            <!-- Header -->
            <div class="review-header">
              <div class="review-header-top">
                <span class="remaining-badge">{{ queue.length }} cards remaining</span>
                <div class="flex items-center gap-3">
                  <span class="progress-counter">{{ reviewedInSession + 1 }} / {{ Math.max(totalQueueCount, queue.length + reviewedInSession) }}</span>
                  <el-popover placement="bottom-end" :width="220" trigger="click">
                    <template #reference>
                      <button type="button" class="settings-btn" title="Review settings" aria-label="Review settings">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
                      </button>
                    </template>
                    <div class="space-y-3 text-sm">
                      <div class="font-semibold text-slate-700">Flashcard Settings</div>
                      <div class="flex items-center justify-between">
                        <span class="text-slate-600">Show IPA</span>
                        <el-switch v-model="showIpaOnFront" size="small" />
                      </div>
                    </div>
                  </el-popover>
                </div>
              </div>
              <div class="progress-track">
                <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
              </div>
            </div>

            <!-- 3D Flip Card -->
            <div class="flashcard-scene">
              <div
                class="flashcard-3d"
                :class="{ 'is-flipped': showAnswer }"
                tabindex="0"
                role="button"
                :aria-label="showAnswer ? 'Flashcard back' : 'Flip card to see answer'"
                @click="!showAnswer && (showAnswer = true)"
                @keydown.enter.prevent="!showAnswer && (showAnswer = true)"
                @keydown.space.prevent="showAnswer = !showAnswer"
              >
                <!-- Front Face -->
                <div class="flashcard-face flashcard-front">
                  <div v-if="currentCard.partOfSpeech" class="pos-badge" :class="posClass(currentCard.partOfSpeech)">
                    {{ currentCard.partOfSpeech }}
                  </div>
                  <h2 class="term-text">{{ currentCard.term }}</h2>

                  <div class="pronunciation-row" @click.stop>
                    <span v-if="showIpaOnFront && currentCard.pronunciationText" class="ipa-text">
                      {{ currentCard.pronunciationText }}
                    </span>
                    <button
                      type="button"
                      class="audio-btn"
                      :class="{ 'is-speaking': speakingLang === 'en-GB' }"
                      @click="speak(currentCard.term, 'en-GB')"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>
                      <span>UK</span>
                    </button>
                    <button
                      type="button"
                      class="audio-btn"
                      :class="{ 'is-speaking': speakingLang === 'en-US' }"
                      @click="speak(currentCard.term, 'en-US')"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>
                      <span>US</span>
                    </button>
                  </div>

                  <div class="active-recall-box">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="shrink-0 text-blue-600"><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/><path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4"/><path d="M17.599 6.5a3 3 0 0 0 .399-1.375"/><path d="M6.003 5.125A3 3 0 0 0 6.401 6.5"/><path d="M3.477 10.896a4 4 0 0 1 .585-.396"/><path d="M19.938 10.5a4 4 0 0 1 .585.396"/><path d="M6 18a4 4 0 0 1-1.967-.516"/><path d="M19.967 17.484A4 4 0 0 1 18 18"/></svg>
                    <span>Recall the meaning, pronunciation, and usage</span>
                  </div>

                  <button type="button" class="flip-primary-btn" @click.stop="showAnswer = true">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
                    <span>Flip Card</span>
                  </button>
                </div>

                <!-- Back Face -->
                <div class="flashcard-face flashcard-back" @click.stop>
                  <div class="back-header">
                    <div class="flex items-center gap-2 flex-wrap">
                      <span class="text-xl font-bold text-slate-900">{{ currentCard.term }}</span>
                      <span v-if="currentCard.partOfSpeech" class="pos-badge" :class="posClass(currentCard.partOfSpeech)">{{ currentCard.partOfSpeech }}</span>
                      <span v-if="currentCard.pronunciationText" class="text-sm text-slate-400">{{ currentCard.pronunciationText }}</span>
                    </div>
                    <div class="flex items-center gap-2">
                      <button type="button" class="audio-btn" :class="{ 'is-speaking': speakingLang === 'en-GB' }" @click="speak(currentCard.term, 'en-GB')">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
                        <span>UK</span>
                      </button>
                      <button type="button" class="audio-btn" :class="{ 'is-speaking': speakingLang === 'en-US' }" @click="speak(currentCard.term, 'en-US')">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
                        <span>US</span>
                      </button>
                      <button type="button" class="audio-btn" @click="showAnswer = false">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
                        <span>Flip Back</span>
                      </button>
                    </div>
                  </div>

                  <div class="back-sections">
                    <div v-if="currentCard.meaningVietnamese" class="back-block">
                      <div class="back-label">Meaning</div>
                      <div class="text-lg font-bold text-slate-900">{{ currentCard.meaningVietnamese }}</div>
                    </div>
                    <div v-if="currentCard.definitionEnglish" class="back-block">
                      <div class="back-label">Definition</div>
                      <div class="text-sm text-slate-600 leading-relaxed">{{ currentCard.definitionEnglish }}</div>
                    </div>
                    <div v-if="currentCard.exampleSentence" class="back-block">
                      <div class="back-label">Example</div>
                      <div class="text-sm italic text-slate-700">"{{ currentCard.exampleSentence }}"</div>
                    </div>
                    <div v-if="currentCard.learnerExample" class="back-block">
                      <div class="back-label">Personal note / My example</div>
                      <div class="text-sm text-indigo-700 bg-indigo-50/70 px-3 py-2 rounded-lg">"{{ currentCard.learnerExample }}"</div>
                    </div>
                    <div v-if="currentCard.collocations" class="back-block">
                      <div class="back-label">Collocations</div>
                      <div class="text-sm text-slate-600 whitespace-pre-line">{{ currentCard.collocations }}</div>
                    </div>
                    <div v-if="currentCard.wordFamily" class="back-block">
                      <div class="back-label">Word family</div>
                      <div class="text-sm text-slate-600 whitespace-pre-line">{{ currentCard.wordFamily }}</div>
                    </div>
                    <div v-if="currentCard.synonyms" class="back-block" style="grid-column: 1 / -1">
                      <div class="back-label">Synonyms</div>
                      <div class="text-sm text-slate-600 whitespace-pre-line">{{ currentCard.synonyms }}</div>
                    </div>
                  </div>

                  <div class="rating-grid">
                    <button type="button" class="rate-btn rate-again" @click="answerCard('AGAIN')">
                      <span class="rate-title">Again</span>
                      <span class="rate-desc">Forgot</span>
                    </button>
                    <button type="button" class="rate-btn rate-hard" @click="answerCard('HARD')">
                      <span class="rate-title">Hard</span>
                      <span class="rate-desc">Struggled</span>
                    </button>
                    <button type="button" class="rate-btn rate-good" @click="answerCard('GOOD')">
                      <span class="rate-title">Good</span>
                      <span class="rate-desc">Recalled</span>
                    </button>
                    <button type="button" class="rate-btn rate-easy" @click="answerCard('EASY')">
                      <span class="rate-title">Easy</span>
                      <span class="rate-desc">Effortless</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </el-tab-pane>

      <el-tab-pane label="Vocabulary Bank" name="bank">
        <el-card shadow="never">
          <div class="toolbar-row">
            <el-input v-model="keyword" placeholder="Search word or meaning..." clearable style="width: 260px" @input="loadVocab" />
            <el-button type="primary" @click="openAdd">+ Add Vocabulary</el-button>
          </div>

          <el-table :data="vocabList" v-loading="loading" style="width: 100%; cursor: pointer" @row-click="openDetail">
            <el-table-column prop="term" label="Word / Phrase" min-width="170">
              <template #default="{ row }">
                <div class="flex items-center gap-2">
                  <strong>{{ row.term }}</strong>
                  <el-tag v-if="row.partOfSpeech" size="small" type="info">{{ row.partOfSpeech }}</el-tag>
                </div>
                <div v-if="row.pronunciationText" class="text-xs text-gray-400">{{ row.pronunciationText }}</div>
              </template>
            </el-table-column>
            <el-table-column label="Audio" width="110" align="center">
              <template #default="{ row }">
                <div class="flex items-center justify-center gap-1" @click.stop>
                  <el-button size="small" plain circle title="UK pronunciation" @click="speak(row.term, 'en-GB')">🇬🇧</el-button>
                  <el-button size="small" plain circle title="US pronunciation" @click="speak(row.term, 'en-US')">🇺🇸</el-button>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="meaningVietnamese" label="Meaning" min-width="170" />
            <el-table-column label="Next Review" width="120" align="center">
              <template #default="{ row }">
                <div>{{ row.intervalDays }} days</div>
                <div v-if="row.nextReviewAt" class="text-xs text-gray-400">{{ formatDate(row.nextReviewAt) }}</div>
              </template>
            </el-table-column>
            <el-table-column label="Actions" width="210" align="center">
              <template #default="{ row }">
                <div class="flex items-center justify-center gap-1" @click.stop>
                  <el-button size="small" plain @click="openDetail(row)">Details</el-button>
                  <el-button size="small" type="primary" plain @click="openEdit(row)">Edit</el-button>
                  <el-button size="small" type="danger" plain @click="confirmDelete(row)">Delete</el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>
    </el-tabs>

    <el-dialog v-model="vocabModalOpen" :title="editingVocabId ? 'Edit Vocabulary' : 'Add New Vocabulary'" width="960px" top="5vh" style="max-width: 95vw">
      <el-form :model="vocabForm" label-position="top" size="default">
        <div class="modal-grid-3">
          <el-form-item label="Word / Phrase" style="grid-column: span 1">
            <div style="display: flex; gap: 6px; width: 100%">
              <el-input v-model="vocabForm.term" placeholder="e.g. Analytics, idempotent..." @keyup.enter="lookupWithAI" />
              <el-button type="primary" plain :loading="aiLookupLoading" :disabled="!vocabForm.term.trim()" @click="lookupWithAI">
                AI Lookup
              </el-button>
            </div>
          </el-form-item>
          <el-form-item label="Part of Speech">
            <el-input v-model="vocabForm.partOfSpeech" placeholder="Noun, Verb, Adj..." />
          </el-form-item>
          <el-form-item label="3. Pronunciation (IPA & Audio)">
            <div style="display: flex; gap: 6px; width: 100%; align-items: center">
              <el-input v-model="vocabForm.pronunciationText" placeholder="/ˌæn.əˈlɪt.ɪks/" />
              <el-button size="small" :disabled="!vocabForm.term.trim()" @click="speak(vocabForm.term, 'en-GB')">🔊 UK</el-button>
              <el-button size="small" :disabled="!vocabForm.term.trim()" @click="speak(vocabForm.term, 'en-US')">🔊 US</el-button>
            </div>
          </el-form-item>
        </div>

        <div class="modal-grid-2">
          <el-form-item label="1. Meaning">
            <el-input v-model="vocabForm.meaningVietnamese" placeholder="Meaning..." />
          </el-form-item>
          <el-form-item label="2. English Definition">
            <el-input v-model="vocabForm.definitionEnglish" placeholder="The discovery, interpretation, and communication..." />
          </el-form-item>
        </div>

        <div class="modal-grid-3">
          <el-form-item label="4. Collocations">
            <el-input v-model="vocabForm.collocations" type="textarea" :rows="3" placeholder="- Data analytics&#10;- Business analytics" />
          </el-form-item>
          <el-form-item label="5. Word Family">
            <el-input v-model="vocabForm.wordFamily" type="textarea" :rows="3" placeholder="- Analyze (v)&#10;- Analysis (n)" />
          </el-form-item>
          <el-form-item label="8. Synonyms / Related Words">
            <el-input v-model="vocabForm.synonyms" type="textarea" :rows="3" placeholder="- Analysis&#10;- Data interpretation" />
          </el-form-item>
        </div>

        <div class="modal-grid-2">
          <el-form-item label="6. Example">
            <el-input v-model="vocabForm.exampleSentence" type="textarea" :rows="2" />
          </el-form-item>
          <el-form-item label="7. My Own Example">
            <el-input v-model="vocabForm.learnerExample" type="textarea" :rows="2" placeholder="I use data analytics to improve..." />
          </el-form-item>
        </div>

        <div v-if="editingVocabId" class="modal-grid-2">
          <el-form-item label="Next Review Date">
            <el-date-picker
              v-model="vocabForm.nextReviewAt"
              type="datetime"
              placeholder="Select next review date"
              style="width: 100%"
            />
          </el-form-item>
          <el-form-item label="Current Interval (days)">
            <el-input-number v-model="vocabForm.intervalDays" :min="0" style="width: 100%" />
          </el-form-item>
        </div>
      </el-form>
      <template #footer>
        <el-button @click="vocabModalOpen = false">Cancel</el-button>
        <el-button type="primary" @click="saveVocab">Save Vocabulary</el-button>
      </template>
    </el-dialog>

    <!-- Detail Modal -->
    <el-dialog v-model="detailModalOpen" :title="selectedVocab ? `${selectedVocab.term} ${selectedVocab.partOfSpeech ? '(' + selectedVocab.partOfSpeech + ')' : ''}` : 'Vocabulary Details'" width="760px" style="max-width: 95vw">
      <div v-if="selectedVocab" class="space-y-4">
        <div class="flex items-center gap-3 pb-3 border-b">
          <span v-if="selectedVocab.pronunciationText" class="text-base text-gray-500">{{ selectedVocab.pronunciationText }}</span>
          <el-button size="small" plain round @click="speak(selectedVocab.term, 'en-GB')">🔊 UK</el-button>
          <el-button size="small" plain round @click="speak(selectedVocab.term, 'en-US')">🔊 US</el-button>
          <el-tag size="small" type="success" class="ml-auto">Interval: {{ selectedVocab.intervalDays }} days</el-tag>
        </div>
        <div class="back-grid">
          <div v-if="selectedVocab.meaningVietnamese">
            <div class="back-label">1. Meaning</div>
            <div class="text-base font-bold text-emerald-600">{{ selectedVocab.meaningVietnamese }}</div>
          </div>
          <div v-if="selectedVocab.definitionEnglish">
            <div class="back-label">2. English definition</div>
            <div class="text-sm text-gray-700">{{ selectedVocab.definitionEnglish }}</div>
          </div>
          <div v-if="selectedVocab.collocations">
            <div class="back-label">4. Collocations</div>
            <div class="text-sm text-gray-700 whitespace-pre-line">{{ selectedVocab.collocations }}</div>
          </div>
          <div v-if="selectedVocab.wordFamily">
            <div class="back-label">5. Word family</div>
            <div class="text-sm text-gray-700 whitespace-pre-line">{{ selectedVocab.wordFamily }}</div>
          </div>
          <div v-if="selectedVocab.exampleSentence">
            <div class="back-label">6. Example</div>
            <div class="text-sm italic text-gray-600 p-2 bg-gray-50 rounded">"{{ selectedVocab.exampleSentence }}"</div>
          </div>
          <div v-if="selectedVocab.learnerExample">
            <div class="back-label">7. My own example</div>
            <div class="text-sm italic text-indigo-700 p-2 bg-indigo-50 rounded">"{{ selectedVocab.learnerExample }}"</div>
          </div>
          <div v-if="selectedVocab.synonyms" style="grid-column: 1 / -1">
            <div class="back-label">8. Synonyms / Related words</div>
            <div class="text-sm text-gray-700 whitespace-pre-line">{{ selectedVocab.synonyms }}</div>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import EnglishSubNav from '@/components/english/EnglishSubNav.vue'
import { ref, reactive, computed, onMounted } from 'vue'
import { englishApi } from '@/api/englishApi'
import type { EnglishVocabularyItem } from '@/types/english'
import { ElMessage, ElMessageBox } from 'element-plus'

const activeTab = ref('review')
const loading = ref(false)
const queue = ref<EnglishVocabularyItem[]>([])
const vocabList = ref<EnglishVocabularyItem[]>([])
const keyword = ref('')
const showAnswer = ref(false)
const vocabModalOpen = ref(false)
const editingVocabId = ref<string | null>(null)
const detailModalOpen = ref(false)
const selectedVocab = ref<EnglishVocabularyItem | null>(null)

function openDetail(row: any) {
  selectedVocab.value = row
  detailModalOpen.value = true
}

function formatDate(iso?: string) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('vi-VN')
}

const vocabForm = reactive({
  term: '',
  partOfSpeech: '',
  pronunciationText: '',
  meaningVietnamese: '',
  definitionEnglish: '',
  collocations: '',
  wordFamily: '',
  exampleSentence: '',
  learnerExample: '',
  synonyms: '',
  nextReviewAt: null as Date | string | null,
  intervalDays: 0,
  itemType: 'WORD' as const
})

const currentCard = computed(() => queue.value[0])
const totalQueueCount = ref(0)
const reviewedInSession = ref(0)
const showIpaOnFront = ref(true)
const speakingLang = ref<'en-GB' | 'en-US' | null>(null)

const progressPercent = computed(() => {
  const total = Math.max(totalQueueCount.value, queue.value.length + reviewedInSession.value)
  if (total === 0) return 0
  return Math.min(100, Math.round(((reviewedInSession.value + 1) / total) * 100))
})

function posClass(pos?: string) {
  const p = (pos || '').toLowerCase()
  if (p.includes('noun')) return 'pos-noun'
  if (p.includes('verb')) return 'pos-verb'
  if (p.includes('adj')) return 'pos-adj'
  if (p.includes('adv')) return 'pos-adv'
  return 'pos-default'
}

async function loadQueue() {
  queue.value = await englishApi.getReviewQueue(20)
  totalQueueCount.value = queue.value.length
  reviewedInSession.value = 0
  showAnswer.value = false
}

async function loadVocab() {
  loading.value = true
  try {
    const res = await englishApi.getVocabulary({ keyword: keyword.value || undefined })
    vocabList.value = res.content || []
  } finally {
    loading.value = false
  }
}

async function answerCard(result: 'AGAIN' | 'HARD' | 'GOOD' | 'EASY') {
  if (!currentCard.value) return
  await englishApi.submitReviewAnswer(currentCard.value.id, result)
  queue.value.shift()
  reviewedInSession.value += 1
  showAnswer.value = false
  loadVocab()
}

const aiLookupLoading = ref(false)

function speak(text: string, lang: 'en-GB' | 'en-US') {
  if (!text || typeof window === 'undefined' || !('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = lang
  speakingLang.value = lang
  utter.onend = () => { speakingLang.value = null }
  utter.onerror = () => { speakingLang.value = null }
  window.speechSynthesis.speak(utter)
}

async function lookupWithAI() {
  if (!vocabForm.term.trim()) return
  aiLookupLoading.value = true
  try {
    const res: any = await englishApi.lookupVocabulary(vocabForm.term.trim())
    if (res.partOfSpeech) vocabForm.partOfSpeech = res.partOfSpeech
    if (res.pronunciationText) vocabForm.pronunciationText = res.pronunciationText
    if (res.meaningVietnamese) vocabForm.meaningVietnamese = res.meaningVietnamese
    if (res.definitionEnglish) vocabForm.definitionEnglish = res.definitionEnglish
    if (res.collocations) vocabForm.collocations = res.collocations
    if (res.wordFamily) vocabForm.wordFamily = res.wordFamily
    if (res.exampleSentence) vocabForm.exampleSentence = res.exampleSentence
    if (res.learnerExample) vocabForm.learnerExample = res.learnerExample
    if (res.synonyms) vocabForm.synonyms = res.synonyms
    ElMessage.success('AI lookup complete!')
  } catch (e: any) {
    ElMessage.error(e?.response?.data?.message || 'Unable to look up word with AI')
  } finally {
    aiLookupLoading.value = false
  }
}

function openAdd() {
  editingVocabId.value = null
  Object.assign(vocabForm, {
    term: '', partOfSpeech: '', pronunciationText: '', meaningVietnamese: '',
    definitionEnglish: '', collocations: '', wordFamily: '', exampleSentence: '',
    learnerExample: '', synonyms: '', nextReviewAt: null, intervalDays: 0
  })
  vocabModalOpen.value = true
}

function openEdit(row: any) {
  editingVocabId.value = row.id
  Object.assign(vocabForm, {
    term: row.term || '',
    partOfSpeech: row.partOfSpeech || '',
    pronunciationText: row.pronunciationText || '',
    meaningVietnamese: row.meaningVietnamese || '',
    definitionEnglish: row.definitionEnglish || '',
    collocations: row.collocations || '',
    wordFamily: row.wordFamily || '',
    exampleSentence: row.exampleSentence || '',
    learnerExample: row.learnerExample || '',
    synonyms: row.synonyms || '',
    nextReviewAt: row.nextReviewAt ? new Date(row.nextReviewAt) : null,
    intervalDays: row.intervalDays ?? 0
  })
  vocabModalOpen.value = true
}

async function confirmDelete(row: any) {
  try {
    await ElMessageBox.confirm(`Are you sure you want to delete "${row.term}" from your vocabulary bank?`, 'Confirm Delete', {
      type: 'warning',
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel'
    })
    await englishApi.deleteVocabulary(row.id)
    ElMessage.success('Vocabulary deleted!')
    loadQueue()
    loadVocab()
  } catch {
    // cancelled
  }
}

async function saveVocab() {
  if (!vocabForm.term.trim()) return
  const payload: any = { ...vocabForm }
  if (payload.nextReviewAt instanceof Date) {
    payload.nextReviewAt = payload.nextReviewAt.toISOString()
  }
  if (editingVocabId.value) {
    await englishApi.updateVocabulary(editingVocabId.value, payload)
    ElMessage.success('Vocabulary updated!')
  } else {
    delete payload.nextReviewAt
    delete payload.intervalDays
    await englishApi.createVocabulary(payload)
    ElMessage.success('Vocabulary added!')
  }
  vocabModalOpen.value = false
  editingVocabId.value = null
  loadQueue()
  loadVocab()
}

onMounted(() => {
  loadQueue()
  loadVocab()
})
</script>

<style scoped lang="scss">
.english-page { display: flex; flex-direction: column; gap: 16px; }
.page-top-bar {
  display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;
  .page-title {
    font-size: 1.5rem; font-weight: 800; display: flex; align-items: center; gap: 8px;
    .lifeos-pill { font-size: 0.75rem; padding: 2px 8px; border-radius: 9999px; background: rgba(16, 185, 129, 0.12); color: var(--color-success); }
  }
}
.nav-pills {
  display: flex; gap: 8px; flex-wrap: wrap;
  .nav-pill {
    padding: 6px 14px; border-radius: 8px; font-size: 0.875rem; font-weight: 600; text-decoration: none;
    color: var(--app-text-muted); background: var(--app-card-bg); border: 1px solid var(--app-card-border);
    &.active { background: rgba(59, 130, 246, 0.12); color: var(--color-primary); border-color: rgba(59, 130, 246, 0.3); }
  }
}
.review-stage {
  background: var(--color-background);
  border-radius: 24px;
  padding: 28px 20px 40px;
  display: flex;
  justify-content: center;
}
.empty-review-card {
  background: var(--app-card-bg, var(--el-bg-color));
  border-radius: 24px;
  border: 1px solid var(--color-border);
  padding: 48px 24px;
  text-align: center;
  width: 88%;
  max-width: 680px;
  box-shadow: none;
}
.flashcard-wrapper {
  width: 88%;
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.review-header {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.review-header-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.remaining-badge {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--color-text-secondary);
}
.progress-counter {
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--color-primary);
}
.settings-btn {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  border: 1px solid var(--color-border);
  background: var(--app-card-bg, var(--el-bg-color));
  color: var(--color-text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all var(--dur-fast) var(--ease-out);
  &:hover {
    color: var(--color-primary);
    border-color: var(--el-color-primary-light-7);
    background: var(--color-primary-soft);
  }
}
.progress-track {
  width: 100%;
  height: 6px;
  background: var(--color-border);
  border-radius: 9999px;
  overflow: hidden;
}
.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--color-primary), var(--color-primary));
  border-radius: 9999px;
  transition: width 0.35s ease;
}
.flashcard-scene {
  perspective: 1400px;
  width: 100%;
}
.flashcard-3d {
  position: relative;
  width: 100%;
  min-height: 400px;
  transition: transform 0.32s cubic-bezier(0.4, 0, 0.2, 1);
  transform-style: preserve-3d;
  cursor: pointer;
  outline: none;
}
.flashcard-3d.is-flipped {
  transform: rotateY(180deg);
  cursor: default;
}
.flashcard-face {
  width: 100%;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  border-radius: 24px;
  padding: 40px 36px;
  border: 1px solid var(--color-border);
  background: var(--app-card-bg, var(--el-bg-color));
  box-shadow: none;
}
.flashcard-front {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 18px;
  min-height: 400px;
  text-align: center;
}
.flashcard-back {
  position: absolute;
  top: 0;
  left: 0;
  transform: rotateY(180deg);
  min-height: 400px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.pos-badge {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  padding: 4px 12px;
  border-radius: 9999px;
  &.pos-noun { background: var(--color-primary-soft); color: var(--color-primary); }
  &.pos-verb { background: color-mix(in srgb, var(--color-success) 10%, transparent); color: var(--color-primary-hover); }
  &.pos-adj { background: var(--color-primary-soft); color: var(--color-primary); }
  &.pos-adv { background: color-mix(in srgb, var(--color-warning) 10%, transparent); color: var(--color-warning); }
  &.pos-default { background: var(--color-surface-secondary); color: var(--color-text-secondary); }
}
.term-text {
  font-size: clamp(2rem, 5vw, 3.75rem);
  font-weight: 700;
  color: var(--color-text-primary);
  letter-spacing: -0.02em;
  line-height: 1.15;
  margin: 0;
  word-break: break-word;
}
.pronunciation-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  flex-wrap: wrap;
}
.ipa-text {
  font-size: 1.05rem;
  color: var(--color-text-secondary);
  margin-right: 4px;
}
.audio-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 9999px;
  border: 1px solid var(--color-border);
  background: var(--color-surface-secondary);
  color: var(--color-text-secondary);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--dur-fast) var(--ease-out);
  &:hover {
    border-color: var(--el-color-primary-light-5);
    background: var(--color-primary-soft);
    color: var(--color-primary);
  }
  &.is-speaking {
    border-color: var(--color-primary);
    background: var(--el-color-primary-light-8);
    color: var(--color-primary);
  }
}
.active-recall-box {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 10px 18px;
  border-radius: 12px;
  background: var(--color-primary-soft);
  color: var(--color-primary);
  font-size: 0.875rem;
  font-weight: 500;
}
.flip-primary-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 28px;
  border-radius: 14px;
  border: none;
  background: var(--color-primary);
  color: var(--el-color-white);
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  box-shadow: none;
  transition: transform var(--dur-fast) var(--ease-out), background var(--dur-fast) var(--ease-out), box-shadow var(--dur-fast) var(--ease-out);
  &:hover {
    background: var(--color-primary);
    transform: translateY(-1px);
    box-shadow: none;
  }
}
.back-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--color-surface-secondary);
}
.back-sections {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 16px;
}
.back-block {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.back-label {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--color-text-muted);
}
.rating-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid var(--color-surface-secondary);
}
.rate-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 12px 10px;
  border-radius: 14px;
  border: 1px solid transparent;
  cursor: pointer;
  transition: all var(--dur-fast) var(--ease-out);
  .rate-title { font-size: 0.92rem; font-weight: 700; }
  .rate-desc { font-size: 0.75rem; opacity: 0.85; }
  &:hover { transform: translateY(-1px); }
}
.rate-again { background: color-mix(in srgb, var(--color-danger) 10%, transparent); color: var(--color-danger); border-color: color-mix(in srgb, var(--color-danger) 35%, transparent); &:hover { background: color-mix(in srgb, var(--color-danger) 16%, transparent); } }
.rate-hard { background: color-mix(in srgb, var(--color-warning) 10%, transparent); color: var(--color-warning); border-color: color-mix(in srgb, var(--color-warning) 35%, transparent); &:hover { background: color-mix(in srgb, var(--color-warning) 16%, transparent); } }
.rate-good { background: var(--color-primary-soft); color: var(--color-primary); border-color: var(--el-color-primary-light-7); &:hover { background: var(--el-color-primary-light-8); } }
.rate-easy { background: color-mix(in srgb, var(--color-success) 10%, transparent); color: var(--color-primary-hover); border-color: color-mix(in srgb, var(--color-success) 35%, transparent); &:hover { background: color-mix(in srgb, var(--color-success) 16%, transparent); } }

.modal-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}
.modal-grid-3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}
.toolbar-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
}

@media (max-width: 768px) {
  .review-stage { padding: 14px 10px 24px; }
  .flashcard-wrapper { width: 100%; }
  .flashcard-face { padding: 24px 18px; }
  .rating-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .modal-grid-2, .modal-grid-3 { grid-template-columns: 1fr; }
}
</style>
