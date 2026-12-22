<template>
  <Teleport to="body">
    <div
      v-if="visible"
      class="selection-vocab-popup"
      :style="{ top: pos.top + 'px', left: pos.left + 'px' }"
      @mousedown.prevent
    >
      <button type="button" class="popup-btn" @click="openPreviewModal">
        + Add "{{ truncatedText }}" to Vocabulary
      </button>
    </div>

    <el-dialog
      v-model="modalOpen"
      title="Add Vocabulary"
      width="920px"
      top="5vh"
      style="max-width: 95vw"
    >
      <el-form :model="vocabForm" label-position="top" v-loading="lookupLoading">
        <div class="modal-grid-3">
          <el-form-item label="Word / Phrase">
            <div style="display: flex; gap: 6px; width: 100%">
              <el-input v-model="vocabForm.term" placeholder="e.g. Analytics, idempotent..." @keyup.enter="runLookup" />
              <el-button type="primary" plain :loading="lookupLoading" :disabled="!vocabForm.term.trim()" @click="runLookup">
                AI Lookup
              </el-button>
            </div>
          </el-form-item>
          <el-form-item label="Part of Speech">
            <el-input v-model="vocabForm.partOfSpeech" placeholder="Noun, Verb, Adj..." />
          </el-form-item>
          <el-form-item label="Pronunciation & Audio">
            <div style="display: flex; gap: 6px; width: 100%; align-items: center">
              <el-input v-model="vocabForm.pronunciationText" placeholder="/ˌæn.əˈlɪt.ɪks/" />
              <el-button size="small" :disabled="!vocabForm.term.trim()" @click="speak(vocabForm.term, 'en-GB')">UK</el-button>
              <el-button size="small" :disabled="!vocabForm.term.trim()" @click="speak(vocabForm.term, 'en-US')">US</el-button>
            </div>
          </el-form-item>
        </div>

        <div class="modal-grid-2">
          <el-form-item label="1. Meaning (Vietnamese)">
            <el-input v-model="vocabForm.meaningVietnamese" />
          </el-form-item>
          <el-form-item label="2. English Definition">
            <el-input v-model="vocabForm.definitionEnglish" />
          </el-form-item>
        </div>

        <div class="modal-grid-3">
          <el-form-item label="4. Collocations">
            <el-input v-model="vocabForm.collocations" type="textarea" :rows="3" />
          </el-form-item>
          <el-form-item label="5. Word Family">
            <el-input v-model="vocabForm.wordFamily" type="textarea" :rows="3" />
          </el-form-item>
          <el-form-item label="8. Synonyms / Related Words">
            <el-input v-model="vocabForm.synonyms" type="textarea" :rows="3" />
          </el-form-item>
        </div>

        <div class="modal-grid-2">
          <el-form-item label="6. Example">
            <el-input v-model="vocabForm.exampleSentence" type="textarea" :rows="2" />
          </el-form-item>
          <el-form-item label="7. My Own Example">
            <el-input v-model="vocabForm.learnerExample" type="textarea" :rows="2" />
          </el-form-item>
        </div>
      </el-form>

      <template #footer>
        <el-button @click="modalOpen = false">Cancel</el-button>
        <el-button type="primary" :loading="saving" :disabled="!vocabForm.term.trim()" @click="saveVocab">
          Save Vocabulary
        </el-button>
      </template>
    </el-dialog>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { englishApi } from '@/api/englishApi'
import { ElMessage } from 'element-plus'

const visible = ref(false)
const selectedText = ref('')
const modalOpen = ref(false)
const lookupLoading = ref(false)
const saving = ref(false)
const pos = ref({ top: 0, left: 0 })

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
  itemType: 'WORD' as 'WORD' | 'PHRASE'
})

const truncatedText = computed(() =>
  selectedText.value.length > 24 ? selectedText.value.slice(0, 24) + '...' : selectedText.value
)

function checkSelection() {
  if (modalOpen.value) return
  const activeTag = document.activeElement?.tagName?.toLowerCase()
  if (activeTag === 'input' || activeTag === 'textarea') {
    visible.value = false
    return
  }

  const sel = window.getSelection()
  const text = (sel?.toString() || '').trim()
  if (!text || text.length > 80 || text.split(/\s+/).length > 8 || !sel?.rangeCount) {
    visible.value = false
    return
  }

  const rect = sel.getRangeAt(0).getBoundingClientRect()
  if (!rect || (rect.width === 0 && rect.height === 0)) {
    visible.value = false
    return
  }

  selectedText.value = text
  pos.value = {
    top: Math.max(8, rect.top + window.scrollY - 42),
    left: Math.max(12, Math.min(window.innerWidth - 260, rect.left + window.scrollX + rect.width / 2 - 110))
  }
  visible.value = true
}

function handleMouseDown(e: MouseEvent) {
  const target = e.target as HTMLElement | null
  if (target?.closest('.selection-vocab-popup')) return
  visible.value = false
}

function speak(text: string, lang: 'en-GB' | 'en-US') {
  if (!text || typeof window === 'undefined' || !('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = lang
  window.speechSynthesis.speak(utter)
}

async function runLookup() {
  const term = vocabForm.term.trim()
  if (!term) return
  lookupLoading.value = true
  try {
    const res: any = await englishApi.lookupVocabulary(term)
    if (res.partOfSpeech) vocabForm.partOfSpeech = res.partOfSpeech
    if (res.pronunciationText) vocabForm.pronunciationText = res.pronunciationText
    if (res.meaningVietnamese) vocabForm.meaningVietnamese = res.meaningVietnamese
    if (res.definitionEnglish) vocabForm.definitionEnglish = res.definitionEnglish
    if (res.collocations) vocabForm.collocations = res.collocations
    if (res.wordFamily) vocabForm.wordFamily = res.wordFamily
    if (res.exampleSentence) vocabForm.exampleSentence = res.exampleSentence
    if (res.learnerExample) vocabForm.learnerExample = res.learnerExample
    if (res.synonyms) vocabForm.synonyms = res.synonyms
  } catch (e: any) {
    ElMessage.warning(e?.response?.data?.message || 'AI lookup unavailable, you can still fill in manually')
  } finally {
    lookupLoading.value = false
  }
}

async function openPreviewModal() {
  const term = selectedText.value.trim()
  if (!term) return
  visible.value = false
  window.getSelection()?.removeAllRanges()

  Object.assign(vocabForm, {
    term,
    partOfSpeech: '',
    pronunciationText: '',
    meaningVietnamese: '',
    definitionEnglish: '',
    collocations: '',
    wordFamily: '',
    exampleSentence: '',
    learnerExample: '',
    synonyms: '',
    itemType: term.includes(' ') ? 'PHRASE' : 'WORD'
  })
  modalOpen.value = true
  await runLookup()
}

async function saveVocab() {
  if (!vocabForm.term.trim()) return
  saving.value = true
  try {
    await englishApi.createVocabulary(vocabForm)
    ElMessage.success(`Added "${vocabForm.term.trim()}" to Vocabulary Bank`)
    modalOpen.value = false
  } catch (e: any) {
    ElMessage.error(e?.response?.data?.message || 'Unable to save vocabulary')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  document.addEventListener('mouseup', checkSelection)
  document.addEventListener('mousedown', handleMouseDown)
})

onUnmounted(() => {
  document.removeEventListener('mouseup', checkSelection)
  document.removeEventListener('mousedown', handleMouseDown)
})
</script>

<style scoped>
.selection-vocab-popup {
  position: absolute;
  z-index: 9999;
  pointer-events: auto;
}
.popup-btn {
  padding: 6px 14px;
  border-radius: 9999px;
  border: 1px solid var(--color-border, #EAEAE5);
  background: var(--color-text-primary, #252823);
  color: var(--el-color-white);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.14);
  transition: transform var(--dur-fast) var(--ease-out), background var(--dur-fast) var(--ease-out);
  white-space: nowrap;
}
.popup-btn:hover {
  background: var(--color-primary, #82947A);
  transform: translateY(-1px);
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
@media (max-width: 768px) {
  .modal-grid-2, .modal-grid-3 {
    grid-template-columns: 1fr;
  }
}
</style>
