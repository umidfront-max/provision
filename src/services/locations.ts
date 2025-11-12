import { defineStore } from 'pinia'
import { api } from './api'
import { notification } from 'ant-design-vue'

const useLocations = defineStore('locations', {
   state: () => ({
      locations: [] as any[],
      statuses: [] as any[],
      total: 0
   }),
   actions: {
      async getLocations(search = '', page = 0, size = 10) {
         try {
            const { data } = await api({
               url: '/api/v1/location/search',
               method: 'GET',
               params: { search, page, size }
            })
            this.locations = data.content || []
            this.total = data.totalElements
         } catch (error: any) {
            notification.error({
               message: 'Xatolik yuz berdi',
               description: error.message || 'Ma’lumot yuklanmadi'
            })
         }
      },
      async createLocation(formData: any) {
         try {
            await api({
               url: `/api/v1/location`,
               method: 'POST',
               data: { ...formData }
            })
            this.getLocations()
         } catch (error: any) {
            notification.error({
               message: 'Xatolik yuz berdi',
               description: error.message || 'Ma’lumot yuklanmadi'
            })
         }
      },
      async updateLocation(formData: any) {
         try {
            await api({
               url: `/api/v1/location?locationId=${formData.id}`,
               method: 'PUT',
               data: { ...formData }
            })
            this.getLocations()
         } catch (error: any) {
            notification.error({
               message: 'Xatolik yuz berdi',
               description: error.message || 'Ma’lumot yuklanmadi'
            })
         }
      }

   }
})

export default useLocations
