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
          <div v-else class="flashcard-box">
            <div class="text-xs text-gray-400 mb-2">Còn {{ queue.length }} thẻ</div>
            <div class="term-text">{{ currentCard.term }}</div>
            <div v-if="currentCard.pronunciationText" class="text-sm text-gray-500 mt-1">
              {{ currentCard.pronunciationText }}
            </div>

            <div v-if="showAnswer" class="answer-box mt-6">
              <div v-if="currentCard.meaningVietnamese" class="text-lg font-bold text-emerald-600">
                {{ currentCard.meaningVietnamese }}
              </div>
              <div v-if="currentCard.definitionEnglish" class="text-sm text-gray-600 mt-2">
                {{ currentCard.definitionEnglish }}
              </div>
              <div v-if="currentCard.exampleSentence" class="text-sm italic text-gray-500 mt-3 p-3 bg-gray-50 rounded-lg">
                "{{ currentCard.exampleSentence }}"
              </div>

              <div class="rating-buttons mt-6">
                <el-button type="danger" plain @click="answerCard('AGAIN')">Again (1 ngày)</el-button>
                <el-button type="warning" plain @click="answerCard('HARD')">Hard (2 ngày)</el-button>
                <el-button type="primary" @click="answerCard('GOOD')">Good (4 ngày)</el-button>
                <el-button type="success" @click="answerCard('EASY')">Easy (7 ngày)</el-button>
              </div>
            </div>
            <div v-else class="mt-6">
              <el-button type="primary" size="large" @click="showAnswer = true">Hiện đáp án</el-button>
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

          <el-table :data="vocabList" v-loading="loading" style="width: 100%">
            <el-table-column prop="term" label="Từ / Cụm từ" min-width="160">
              <template #default="{ row }">
                <strong>{{ row.term }}</strong>
                <div v-if="row.pronunciationText" class="text-xs text-gray-400">{{ row.pronunciationText }}</div>
              </template>
            </el-table-column>
            <el-table-column prop="meaningVietnamese" label="Nghĩa tiếng Việt" min-width="180" />
            <el-table-column prop="exampleSentence" label="Ví dụ" min-width="220" />
            <el-table-column label="Chu kỳ" width="100" align="center">
              <template #default="{ row }">{{ row.intervalDays }} ngày</template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-tab-pane>
    </el-tabs>

    <el-dialog v-model="vocabModalOpen" title="Thêm từ vựng mới" width="480px">
      <el-form :model="vocabForm" label-position="top">
        <el-form-item label="Từ / Cụm từ">
          <div style="display: flex; gap: 8px; width: 100%">
            <el-input v-model="vocabForm.term" placeholder="VD: idempotent, tradeoff..." @keyup.enter="lookupWithAI" />
            <el-button type="primary" plain :loading="aiLookupLoading" :disabled="!vocabForm.term.trim()" @click="lookupWithAI">
              AI Tra từ
            </el-button>
          </div>
        </el-form-item>
        <el-form-item label="Phiên âm">
          <el-input v-model="vocabForm.pronunciationText" placeholder="/ˌaɪ.dɛmˈpoʊ.tənt/" />
        </el-form-item>
        <el-form-item label="Nghĩa tiếng Việt">
          <el-input v-model="vocabForm.meaningVietnamese" />
        </el-form-item>
        <el-form-item label="Định nghĩa tiếng Anh">
          <el-input v-model="vocabForm.definitionEnglish" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="Câu ví dụ">
          <el-input v-model="vocabForm.exampleSentence" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="vocabModalOpen = false">Hủy</el-button>
        <el-button type="primary" @click="saveVocab">Lưu từ vựng</el-button>
      </template>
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

const vocabForm = reactive({
  term: '',
  pronunciationText: '',
  meaningVietnamese: '',
  definitionEnglish: '',
  exampleSentence: '',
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

async function lookupWithAI() {
  if (!vocabForm.term.trim()) return
  aiLookupLoading.value = true
  try {
    const res = await englishApi.lookupVocabulary(vocabForm.term.trim())
    if (res.pronunciationText) vocabForm.pronunciationText = res.pronunciationText
    if (res.meaningVietnamese) vocabForm.meaningVietnamese = res.meaningVietnamese
    if (res.definitionEnglish) vocabForm.definitionEnglish = res.definitionEnglish
    if (res.exampleSentence) vocabForm.exampleSentence = res.exampleSentence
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
  Object.assign(vocabForm, { term: '', pronunciationText: '', meaningVietnamese: '', definitionEnglish: '', exampleSentence: '' })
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
.flashcard-box {
  text-align: center;
  padding: 24px 16px;
  .term-text { font-size: 2rem; font-weight: 800; color: var(--app-text); }
  .rating-buttons { display: flex; justify-content: center; gap: 10px; flex-wrap: wrap; }
}
.toolbar-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
}
</style>
