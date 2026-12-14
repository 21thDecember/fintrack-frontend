import apiClient from './client'
import type { ApiResponse, PageResponse } from '@/types/api'
import type {
  EnglishDashboard,
  EnglishGoal,
  EnglishResource,
  EnglishSession,
  EnglishVocabularyItem
} from '@/types/english'

export const englishApi = {
  getDashboard: async (): Promise<EnglishDashboard> => {
    const res = await apiClient.get<ApiResponse<EnglishDashboard>>('/english/dashboard')
    return res.data.data
  },

  getGoals: async (): Promise<EnglishGoal[]> => {
    const res = await apiClient.get<ApiResponse<EnglishGoal[]>>('/english/goals')
    return res.data.data
  },
  createGoal: async (data: Partial<EnglishGoal>): Promise<EnglishGoal> => {
    const res = await apiClient.post<ApiResponse<EnglishGoal>>('/english/goals', data)
    return res.data.data
  },

  getResources: async (params?: { page?: number; size?: number; resourceType?: string; keyword?: string }): Promise<PageResponse<EnglishResource>> => {
    const res = await apiClient.get<ApiResponse<PageResponse<EnglishResource>>>('/english/resources', { params })
    return res.data.data
  },
  createResource: async (data: Partial<EnglishResource>): Promise<EnglishResource> => {
    const res = await apiClient.post<ApiResponse<EnglishResource>>('/english/resources', data)
    return res.data.data
  },
  deleteResource: async (id: string): Promise<void> => {
    await apiClient.delete(`/english/resources/${id}`)
  },

  getSessions: async (params?: { page?: number; size?: number; skill?: string; status?: string }): Promise<PageResponse<EnglishSession>> => {
    const res = await apiClient.get<ApiResponse<PageResponse<EnglishSession>>>('/english/sessions', { params })
    return res.data.data
  },
  createSession: async (data: Partial<EnglishSession>): Promise<EnglishSession> => {
    const res = await apiClient.post<ApiResponse<EnglishSession>>('/english/sessions', data)
    return res.data.data
  },
  completeSession: async (id: string, data: { durationSeconds?: number; selfRating?: number; difficulty?: string; outcomeNotes?: string }): Promise<EnglishSession> => {
    const res = await apiClient.patch<ApiResponse<EnglishSession>>(`/english/sessions/${id}/complete`, data)
    return res.data.data
  },

  getVocabulary: async (params?: { page?: number; size?: number; status?: string; keyword?: string }): Promise<PageResponse<EnglishVocabularyItem>> => {
    const res = await apiClient.get<ApiResponse<PageResponse<EnglishVocabularyItem>>>('/english/vocabulary', { params })
    return res.data.data
  },
  createVocabulary: async (data: Partial<EnglishVocabularyItem>): Promise<EnglishVocabularyItem> => {
    const res = await apiClient.post<ApiResponse<EnglishVocabularyItem>>('/english/vocabulary', data)
    return res.data.data
  },
  archiveVocabulary: async (id: string): Promise<EnglishVocabularyItem> => {
    const res = await apiClient.patch<ApiResponse<EnglishVocabularyItem>>(`/english/vocabulary/${id}/archive`)
    return res.data.data
  },
  updateVocabulary: async (id: string, data: Partial<EnglishVocabularyItem>): Promise<EnglishVocabularyItem> => {
    const res = await apiClient.put<ApiResponse<EnglishVocabularyItem>>(`/english/vocabulary/${id}`, data)
    return res.data.data
  },
  deleteVocabulary: async (id: string): Promise<void> => {
    await apiClient.delete(`/english/vocabulary/${id}`)
  },
  lookupVocabulary: async (term: string): Promise<{ pronunciationText?: string; meaningVietnamese?: string; definitionEnglish?: string; exampleSentence?: string }> => {
    const res = await apiClient.post<ApiResponse<any>>('/english/vocabulary/ai-lookup', { term }, { timeout: 60000 })
    return res.data.data
  },

  getReviewQueue: async (limit = 20): Promise<EnglishVocabularyItem[]> => {
    const res = await apiClient.get<ApiResponse<EnglishVocabularyItem[]>>('/english/review/queue', { params: { limit } })
    return res.data.data
  },
  submitReviewAnswer: async (vocabularyId: string, result: 'AGAIN' | 'HARD' | 'GOOD' | 'EASY', reviewMode = 'EN_TO_MEANING'): Promise<EnglishVocabularyItem> => {
    const res = await apiClient.post<ApiResponse<EnglishVocabularyItem>>(`/english/review/${vocabularyId}/answer`, { result, reviewMode })
    return res.data.data
  },

  // Reading (Milestone 3)
  getReadingRecords: async (): Promise<any[]> => {
    const res = await apiClient.get<ApiResponse<any[]>>('/english/reading')
    return res.data.data
  },
  analyzeReading: async (data: { title: string; sourceText: string; readingPurpose: string; runAi: boolean }): Promise<any> => {
    const res = await apiClient.post<ApiResponse<any>>('/english/reading/analyze', data, { timeout: 60000 })
    return res.data.data
  },

  // Writing & Error Bank (Milestone 4)
  getWritingRecords: async (): Promise<any[]> => {
    const res = await apiClient.get<ApiResponse<any[]>>('/english/writing')
    return res.data.data
  },
  reviewWriting: async (data: { writingType: string; prompt?: string; originalDraft: string; runAi: boolean }): Promise<any> => {
    const res = await apiClient.post<ApiResponse<any>>('/english/writing/review', data, { timeout: 60000 })
    return res.data.data
  },
  fixSentence: async (sentence: string, tone = 'Natural'): Promise<{ corrected: string; explanation?: string; grammarPoints?: string[]; alternatives?: { style: string; sentence: string }[] }> => {
    const res = await apiClient.post<ApiResponse<any>>('/english/writing/fix-sentence', { sentence, tone }, { timeout: 60000 })
    return res.data.data
  },
  translateViToEn: async (text: string, tone = 'Natural'): Promise<{ primary: string; nuanceNote?: string; alternatives?: { style: string; sentence: string }[]; keyPhrases?: { phrase: string; meaning: string }[] }> => {
    const res = await apiClient.post<ApiResponse<any>>('/english/writing/translate-vi-en', { text, tone }, { timeout: 60000 })
    return res.data.data
  },
  getGrammarErrors: async (): Promise<any[]> => {
    const res = await apiClient.get<ApiResponse<any[]>>('/english/grammar/errors')
    return res.data.data
  },
  addGrammarError: async (data: any): Promise<any> => {
    const res = await apiClient.post<ApiResponse<any>>('/english/grammar/errors', data)
    return res.data.data
  },
  updateErrorStatus: async (id: string, status: string): Promise<any> => {
    const res = await apiClient.patch<ApiResponse<any>>(`/english/grammar/errors/${id}/status`, { status })
    return res.data.data
  },

  // Listening (Milestone 5)
  getListeningRecords: async (): Promise<any[]> => {
    const res = await apiClient.get<ApiResponse<any[]>>('/english/listening')
    return res.data.data
  },
  analyzeListening: async (data: { title: string; audioUrl?: string; transcript: string; mode: string; runAi: boolean }): Promise<any> => {
    const res = await apiClient.post<ApiResponse<any>>('/english/listening/analyze', data, { timeout: 60000 })
    return res.data.data
  },

  // Speaking (Milestone 6)
  getSpeakingRecords: async (): Promise<any[]> => {
    const res = await apiClient.get<ApiResponse<any[]>>('/english/speaking')
    return res.data.data
  },
  feedbackSpeaking: async (data: { topic: string; mode: string; transcript: string; durationSeconds?: number; selfRating?: number; runAi: boolean }): Promise<any> => {
    const res = await apiClient.post<ApiResponse<any>>('/english/speaking/feedback', data, { timeout: 60000 })
    return res.data.data
  },

  // Weekly Review (Milestone 7)
  getWeeklyReviews: async (): Promise<any[]> => {
    const res = await apiClient.get<ApiResponse<any[]>>('/english/weekly-reviews')
    return res.data.data
  },
  generateWeeklyReview: async (runAi = true): Promise<any> => {
    const res = await apiClient.post<ApiResponse<any>>('/english/weekly-reviews/generate', { runAi }, { timeout: 60000 })
    return res.data.data
  },
  updateWeeklyReview: async (id: string, data: { userEditedContent?: string; status?: string }): Promise<any> => {
    const res = await apiClient.put<ApiResponse<any>>(`/english/weekly-reviews/${id}`, data)
    return res.data.data
  }
}
