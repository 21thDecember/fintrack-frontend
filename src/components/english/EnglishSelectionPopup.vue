<template>
  <Teleport to="body">
    <div
      v-if="visible"
      class="selection-vocab-popup"
      :style="{ top: pos.top + 'px', left: pos.left + 'px' }"
      @mousedown.prevent
    >
      <button type="button" class="popup-btn" :disabled="saving" @click="addSelectionToVocab">
        <span v-if="saving">Adding...</span>
        <span v-else>+ Add "{{ truncatedText }}" to Vocabulary</span>
      </button>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { englishApi } from '@/api/englishApi'
import { ElMessage } from 'element-plus'

const visible = ref(false)
const selectedText = ref('')
const saving = ref(false)
const pos = ref({ top: 0, left: 0 })

const truncatedText = computed(() =>
  selectedText.value.length > 24 ? selectedText.value.slice(0, 24) + '...' : selectedText.value
)

function checkSelection() {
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

async function addSelectionToVocab() {
  const term = selectedText.value.trim()
  if (!term || saving.value) return
  saving.value = true
  try {
    let payload: any = {
      term,
      itemType: term.includes(' ') ? 'PHRASE' : 'WORD'
    }
    try {
      const lookup: any = await englishApi.lookupVocabulary(term)
      payload = {
        ...payload,
        partOfSpeech: lookup.partOfSpeech || '',
        pronunciationText: lookup.pronunciationText || '',
        meaningVietnamese: lookup.meaningVietnamese || '',
        definitionEnglish: lookup.definitionEnglish || '',
        collocations: lookup.collocations || '',
        wordFamily: lookup.wordFamily || '',
        exampleSentence: lookup.exampleSentence || '',
        learnerExample: lookup.learnerExample || '',
        synonyms: lookup.synonyms || ''
      }
    } catch {
      // Fallback: save term even if AI lookup is unavailable
    }
    await englishApi.createVocabulary(payload)
    ElMessage.success(`Added "${term}" to Vocabulary Bank`)
    visible.value = false
    window.getSelection()?.removeAllRanges()
  } catch (e: any) {
    ElMessage.error(e?.response?.data?.message || 'Unable to add vocabulary')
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
  color: #ffffff;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.14);
  transition: transform 0.15s ease, background 0.15s ease;
  white-space: nowrap;
}
.popup-btn:hover:not(:disabled) {
  background: var(--color-primary, #82947A);
  transform: translateY(-1px);
}
.popup-btn:disabled {
  opacity: 0.7;
  cursor: wait;
}
</style>
