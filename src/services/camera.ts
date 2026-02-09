import { defineStore } from 'pinia'
import { api } from './api'
import { notification } from 'ant-design-vue'

const useCamera = defineStore('cameras', {
   state: () => ({
      cameras: [] as any[],
      statuses: [] as any[],
      total: 0,
      token: '',
   }),

   actions: {
      async getCameras() {
         try {
            const { data } = await api({
               url: '/api/v1/cameras',
               method: 'GET',
            })
            this.cameras = data?.content || []
         } catch (error: any) {
            notification.error({
               message: 'Xatolik yuz berdi',
               description: error?.message || 'Ma’lumot yuklanmadi',
            })
            throw error
         }
      },

      async getVisionToken() {
         try {
            const { data } = await api({
               url: '/api/v1/auth/vision-labs/token',
               method: 'GET',
            })
            this.token = data
         } catch (error: any) {
            notification.error({
               message: 'Xatolik yuz berdi',
               description: error?.message || 'Ma’lumot yuklanmadi',
            })
            throw error
         }
      },

      // ✅ Kamera ON/OFF
      async setCameraState(payload: { cameraId: string; enabled: boolean }) {
         try {
            await api({
               url: `/api/v1/cameras/${payload.cameraId}/state`,
               method: 'PATCH',
               data: payload,
            })
            await this.getCameras()
         } catch (error: any) {
            notification.error({
               message: 'Xatolik yuz berdi',
               description: error?.message || 'Amal bajarilmadi',
            })
            throw error
         }
      },

      // ✅ Analytics ON/OFF
      async setCameraAnalytics(payload: { cameraId: string; analyticsOn: boolean }) {
         try {
            await api({
               url: `/api/v1/cameras/${payload.cameraId}/analytics`,
               method: 'PATCH',
               data: payload,
            })
            await this.getCameras()
         } catch (error: any) {
            notification.error({
               message: 'Xatolik yuz berdi',
               description: error?.message || 'Amal bajarilmadi',
            })
            throw error
         }
      },

      // ✅ Check camera
      async checkCamera(payload: { cameraId: string }) {
         try {
            await api({
               url: `/api/v1/cameras/${payload.cameraId}/check`,
               method: 'POST',
               data: payload,
            })
            await this.getCameras()
         } catch (error: any) {
            notification.error({
               message: 'Xatolik yuz berdi',
               description: error?.message || 'Tekshirishda xatolik',
            })
            throw error
         }
      },
   },
})

export default useCamera
