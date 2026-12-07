<template>
  <div class="english-page">
    <div class="page-top-bar">
      <div class="title-group">
        <h1 class="page-title">Từ vựng & Ôn tập <span class="lifeos-pill">LifeOS</span></h1>
      </div>
      <EnglishSubNav />
    </div>

    <el-tabs v-model="activeTab">
      <el-tab-pane :label="`Ôn tập hôm nay (${queue.length})`" name="review">
        <el-card shadow="never" class="review-card">
          <div v-if="queue.length === 0" class="text-center py-10">
            <div class="text-3xl mb-2">🎉</div>
            <div class="font-bold text-base">Bạn đã hoàn thành hết thẻ đến hạn hôm nay!</div>
            <el-button class="mt-4" type="primary" plain @click="activeTab = 'bank'">Xem ngân hàng từ vựng</el-button>
          </div>
          <div v-else class="flashcard-scene">
            <div class="text-xs text-gray-400 mb-3 text-center">Còn {{ queue.length }} thẻ cần ôn</div>
            <div class="flashcard-3d" :class="{ 'is-flipped': showAnswer }" @click="!showAnswer && (showAnswer = true)">
              <!-- Front Face -->
              <div class="flashcard-face flashcard-front">
                <div v-if="currentCard.partOfSpeech" class="pos-badge">{{ currentCard.partOfSpeech }}</div>
                <div class="term-text">{{ currentCard.term }}</div>
                <div class="flex items-center justify-center gap-2 mt-3" @click.stop>
                  <span v-if="currentCard.pronunciationText" class="text-sm text-gray-500">{{ currentCard.pronunciationText }}</span>
                  <el-button size="small" plain round @click="speak(currentCard.term, 'en-GB')">🔊 UK</el-button>
                  <el-button size="small" plain round @click="speak(currentCard.term, 'en-US')">🔊 US</el-button>
                </div>
                <div class="active-recall-hint mt-8">
                  🧠 <strong>Active Recall:</strong> Tự nhớ lại <em>nghĩa, cách phát âm, cách sử dụng</em>
                </div>
                <el-button class="mt-4" type="primary" size="large" round @click.stop="showAnswer = true">
                  🔄 Lật thẻ xem đáp án
                </el-button>
              </div>

              <!-- Back Face -->
              <div class="flashcard-face flashcard-back">
                <div class="flex items-center justify-between border-b pb-3 mb-4">
                  <div>
                    <span class="text-xl font-bold">{{ currentCard.term }}</span>
                    <span v-if="currentCard.partOfSpeech" class="ml-2 text-xs font-semibold text-indigo-500 uppercase">{{ currentCard.partOfSpeech }}</span>
                    <span v-if="currentCard.pronunciationText" class="ml-2 text-sm text-gray-400">{{ currentCard.pronunciationText }}</span>
                  </div>
                  <div class="flex items-center gap-2">
                    <el-button size="small" plain round @click.stop="speak(currentCard.term, 'en-GB')">🔊 UK</el-button>
                    <el-button size="small" plain round @click.stop="speak(currentCard.term, 'en-US')">🔊 US</el-button>
                    <el-button size="small" plain round @click.stop="showAnswer = false">↩️ Úp thẻ</el-button>
                  </div>
                </div>

                <div class="back-grid text-left">
                  <div v-if="currentCard.meaningVietnamese" class="back-item">
                    <div class="back-label">1. Meaning</div>
                    <div class="text-base font-bold text-emerald-600">{{ currentCard.meaningVietnamese }}</div>
                  </div>
                  <div v-if="currentCard.definitionEnglish" class="back-item">
                    <div class="back-label">2. English definition</div>
                    <div class="text-sm text-gray-700">{{ currentCard.definitionEnglish }}</div>
                  </div>
                  <div v-if="currentCard.collocations" class="back-item">
                    <div class="back-label">4. Collocations</div>
                    <div class="text-sm text-gray-700 whitespace-pre-line">{{ currentCard.collocations }}</div>
                  </div>
                  <div v-if="currentCard.wordFamily" class="back-item">
                    <div class="back-label">5. Word family</div>
                    <div class="text-sm text-gray-700 whitespace-pre-line">{{ currentCard.wordFamily }}</div>
                  </div>
                  <div v-if="currentCard.exampleSentence" class="back-item">
                    <div class="back-label">6. Example</div>
                    <div class="text-sm italic text-gray-600 p-2 bg-gray-50 rounded">"{{ currentCard.exampleSentence }}"</div>
                  </div>
                  <div v-if="currentCard.learnerExample" class="back-item">
                    <div class="back-label">7. My own example</div>
                    <div class="text-sm italic text-indigo-700 p-2 bg-indigo-50 rounded">"{{ currentCard.learnerExample }}"</div>
                  </div>
                  <div v-if="currentCard.synonyms" class="back-item" style="grid-column: 1 / -1">
                    <div class="back-label">8. Synonyms / Related words</div>
                    <div class="text-sm text-gray-700 whitespace-pre-line">{{ currentCard.synonyms }}</div>
                  </div>
                </div>

                <div class="rating-buttons mt-6 pt-4 border-t justify-center" @click.stop>
                  <el-button type="danger" plain @click="answerCard('AGAIN')">Again (1 ngày)</el-button>
                  <el-button type="warning" plain @click="answerCard('HARD')">Hard (Giữ mức)</el-button>
                  <el-button type="primary" @click="answerCard('GOOD')">Good (Mức tiếp)</el-button>
                  <el-button type="success" @click="answerCard('EASY')">Easy (+2 mức)</el-button>
                </div>
              </div>
            </div>
          </div>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="Ngân hàng từ vựng" name="bank">
        <el-card shadow="never">
          <div class="toolbar-row">
            <el-input v-model="keyword" placeholder="Tìm từ vựng hoặc nghĩa..." clearable style="width: 260px" @input="loadVocab" />
            <el-button type="primary" @click="vocabModalOpen = true">+ Thêm từ vựng</el-button>
          </div>

          <el-table :data="vocabList" v-loading="loading" style="width: 100%; cursor: pointer" @row-click="openDetail">
            <el-table-column prop="term" label="Từ / Cụm từ" min-width="170">
              <template #default="{ row }">
                <div class="flex items-center gap-2">
                  <strong>{{ row.term }}</strong>
                  <el-tag v-if="row.partOfSpeech" size="small" type="info">{{ row.partOfSpeech }}</el-tag>
                </div>
                <div v-if="row.pronunciationText" class="text-xs text-gray-400">{{ row.pronunciationText }}</div>
              </template>
            </el-table-column>
            <el-table-column label="Phát âm" width="130" align="center">
              <template #default="{ row }">
                <div class="flex items-center justify-center gap-1" @click.stop>
                  <el-button size="small" plain circle title="Phát âm UK" @click="speak(row.term, 'en-GB')">🇬🇧</el-button>
                  <el-button size="small" plain circle title="Phát âm US" @click="speak(row.term, 'en-US')">🇺🇸</el-button>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="meaningVietnamese" label="Nghĩa tiếng Việt" min-width="180" />
            <el-table-column prop="exampleSentence" label="Ví dụ" min-width="220" show-overflow-tooltip />
            <el-table-column label="Chu kỳ" width="90" align="center">
              <template #default="{ row }">{{ row.intervalDays }} ngày</template>
            </el-table-column>
            <el-table-column label="" width="95" align="center">
              <template #default="{ row }">
                <el-button size="small" type="primary" plain @click.stop="openDetail(row)">Chi tiết</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>
    </el-tabs>

    <el-dialog v-model="vocabModalOpen" title="Thêm từ vựng mới" width="960px" top="5vh" style="max-width: 95vw">
      <el-form :model="vocabForm" label-position="top" size="default">
        <div class="modal-grid-3">
          <el-form-item label="Từ / Cụm từ" style="grid-column: span 1">
            <div style="display: flex; gap: 6px; width: 100%">
              <el-input v-model="vocabForm.term" placeholder="VD: Analytics, idempotent..." @keyup.enter="lookupWithAI" />
              <el-button type="primary" plain :loading="aiLookupLoading" :disabled="!vocabForm.term.trim()" @click="lookupWithAI">
                ✨ AI Tra từ
              </el-button>
            </div>
          </el-form-item>
          <el-form-item label="Loại từ (Part of Speech)">
            <el-input v-model="vocabForm.partOfSpeech" placeholder="Noun, Verb, Adj..." />
          </el-form-item>
          <el-form-item label="3. Pronunciation (Phiên âm & Nghe)">
            <div style="display: flex; gap: 6px; width: 100%; align-items: center">
              <el-input v-model="vocabForm.pronunciationText" placeholder="/ˌæn.əˈlɪt.ɪks/" />
              <el-button size="small" :disabled="!vocabForm.term.trim()" @click="speak(vocabForm.term, 'en-GB')">🔊 UK</el-button>
              <el-button size="small" :disabled="!vocabForm.term.trim()" @click="speak(vocabForm.term, 'en-US')">🔊 US</el-button>
            </div>
          </el-form-item>
        </div>

        <div class="modal-grid-2">
          <el-form-item label="1. Meaning (Nghĩa tiếng Việt)">
            <el-input v-model="vocabForm.meaningVietnamese" placeholder="Phân tích dữ liệu" />
          </el-form-item>
          <el-form-item label="2. English definition">
            <el-input v-model="vocabForm.definitionEnglish" placeholder="The discovery, interpretation, and communication..." />
          </el-form-item>
        </div>

        <div class="modal-grid-3">
          <el-form-item label="4. Collocations – Cụm từ đi cùng">
            <el-input v-model="vocabForm.collocations" type="textarea" :rows="3" placeholder="- Data analytics&#10;- Business analytics" />
          </el-form-item>
          <el-form-item label="5. Word family – Họ từ">
            <el-input v-model="vocabForm.wordFamily" type="textarea" :rows="3" placeholder="- Analyze (v): Phân tích&#10;- Analysis (n): Sự phân tích" />
          </el-form-item>
          <el-form-item label="8. Synonyms / Related words">
            <el-input v-model="vocabForm.synonyms" type="textarea" :rows="3" placeholder="- Analysis&#10;- Data interpretation" />
          </el-form-item>
        </div>

        <div class="modal-grid-2">
          <el-form-item label="6. Example – Ví dụ">
            <el-input v-model="vocabForm.exampleSentence" type="textarea" :rows="2" />
          </el-form-item>
          <el-form-item label="7. My own example – Ví dụ của bản thân">
            <el-input v-model="vocabForm.learnerExample" type="textarea" :rows="2" placeholder="I use data analytics to improve..." />
          </el-form-item>
        </div>
      </el-form>
      <template #footer>
        <el-button @click="vocabModalOpen = false">Hủy</el-button>
        <el-button type="primary" @click="saveVocab">Lưu từ vựng</el-button>
      </template>
    </el-dialog>

    <!-- Detail Modal -->
    <el-dialog v-model="detailModalOpen" :title="selectedVocab ? `${selectedVocab.term} ${selectedVocab.partOfSpeech ? '(' + selectedVocab.partOfSpeech + ')' : ''}` : 'Chi tiết từ vựng'" width="760px" style="max-width: 95vw">
      <div v-if="selectedVocab" class="space-y-4">
        <div class="flex items-center gap-3 pb-3 border-b">
          <span v-if="selectedVocab.pronunciationText" class="text-base text-gray-500">{{ selectedVocab.pronunciationText }}</span>
          <el-button size="small" plain round @click="speak(selectedVocab.term, 'en-GB')">🔊 UK</el-button>
          <el-button size="small" plain round @click="speak(selectedVocab.term, 'en-US')">🔊 US</el-button>
          <el-tag size="small" type="success" class="ml-auto">Chu kỳ: {{ selectedVocab.intervalDays }} ngày</el-tag>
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
import { ElMessage } from 'element-plus'

const activeTab = ref('review')
const loading = ref(false)
const queue = ref<EnglishVocabularyItem[]>([])
const vocabList = ref<EnglishVocabularyItem[]>([])
const keyword = ref('')
const showAnswer = ref(false)
const vocabModalOpen = ref(false)
const detailModalOpen = ref(false)
const selectedVocab = ref<EnglishVocabularyItem | null>(null)

function openDetail(row: any) {
  selectedVocab.value = row
  detailModalOpen.value = true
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
  itemType: 'WORD' as const
})

const currentCard = computed(() => queue.value[0])

async function loadQueue() {
  queue.value = await englishApi.getReviewQueue(20)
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
  showAnswer.value = false
  loadVocab()
}

const aiLookupLoading = ref(false)

function speak(text: string, lang: 'en-GB' | 'en-US') {
  if (!text || typeof window === 'undefined' || !('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = lang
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
    ElMessage.success('Đã tra từ bằng AI!')
  } catch (e: any) {
    ElMessage.error(e?.response?.data?.message || 'Không thể tra từ bằng AI')
  } finally {
    aiLookupLoading.value = false
  }
}

async function saveVocab() {
  if (!vocabForm.term.trim()) return
  await englishApi.createVocabulary(vocabForm)
  ElMessage.success('Đã thêm từ vựng!')
  vocabModalOpen.value = false
  Object.assign(vocabForm, {
    term: '', partOfSpeech: '', pronunciationText: '', meaningVietnamese: '',
    definitionEnglish: '', collocations: '', wordFamily: '', exampleSentence: '',
    learnerExample: '', synonyms: ''
  })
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
    .lifeos-pill { font-size: 0.75rem; padding: 2px 8px; border-radius: 9999px; background: rgba(16, 185, 129, 0.12); color: #10B981; }
  }
}
.nav-pills {
  display: flex; gap: 8px; flex-wrap: wrap;
  .nav-pill {
    padding: 6px 14px; border-radius: 8px; font-size: 0.875rem; font-weight: 600; text-decoration: none;
    color: var(--app-text-muted); background: var(--app-card-bg); border: 1px solid var(--app-card-border);
    &.active { background: rgba(59, 130, 246, 0.12); color: #3B82F6; border-color: rgba(59, 130, 246, 0.3); }
  }
}
.flashcard-scene {
  perspective: 1200px;
  max-width: 680px;
  margin: 8px auto 16px;
}
.flashcard-3d {
  position: relative;
  width: 100%;
  min-height: 290px;
  transition: transform 0.6s cubic-bezier(0.4, 0.2, 0.2, 1);
  transform-style: preserve-3d;
  cursor: pointer;
}
.flashcard-3d.is-flipped {
  transform: rotateY(180deg);
  cursor: default;
}
.flashcard-face {
  width: 100%;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  border-radius: 18px;
  padding: 28px 28px;
  border: 1px solid var(--el-border-color-light, #e4e7ed);
  background: var(--el-bg-color, #ffffff);
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06);
}
.flashcard-front {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  min-height: 290px;
  text-align: center;
  background: linear-gradient(145deg, rgba(59, 130, 246, 0.05), rgba(16, 185, 129, 0.05));
}
.flashcard-back {
  position: absolute;
  top: 0;
  left: 0;
  transform: rotateY(180deg);
  min-height: 290px;
}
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
.pos-badge {
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding: 3px 10px;
  border-radius: 9999px;
  background: rgba(99, 102, 241, 0.12);
  color: #6366f1;
  margin-bottom: 10px;
}
.term-text {
  font-size: 2.25rem;
  font-weight: 800;
  color: var(--app-text);
}
.active-recall-hint {
  font-size: 0.875rem;
  color: var(--el-text-color-secondary, #909399);
}
.back-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 14px;
}
.back-label {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--el-text-color-secondary, #909399);
  margin-bottom: 4px;
}
.rating-buttons { display: flex; justify-content: center; gap: 10px; flex-wrap: wrap; }
.toolbar-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
}
</style>
