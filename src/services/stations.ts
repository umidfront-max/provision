import { defineStore } from 'pinia'
import { api } from './api'
import { notification } from 'ant-design-vue'

const useStations = defineStore('stations', {
   state: () => ({
      stations: [] as any[],
      total: 0
   }),
   actions: {
      async getStations(query = '') {
         try {
            const { data } = await api({
               url: 'api/v1/charging-stations/admin/search',
               method: 'GET',
               params: { query, sort: 'address' }
            })
            this.stations = data.content || []
            this.total = data.totalElements
         } catch (error: any) {
            notification.error({
               message: 'Xatolik yuz berdi',
               description: error.message || 'Ma’lumot yuklanmadi'
            })
         }
      },
      async updateStations(formData: any) {
         try {
            await api({
               url: `/api/v1/charging-stations/admin/${formData.id}`,
               method: 'PUT',
               data: { ...formData }
            })
            this.getStations()
         } catch (error: any) {
            notification.error({
               message: 'Xatolik yuz berdi',
               description: error.message || 'Ma’lumot yuklanmadi'
            })
         }
      }

   }
})

export default useStations
