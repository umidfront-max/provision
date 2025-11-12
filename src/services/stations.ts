import { defineStore } from 'pinia'
import { api } from './api'
import { notification } from 'ant-design-vue'

const useStations = defineStore('stations', {
   state: () => ({
      stations: [] as any[],
      statuses: [] as any[],
      total: 0
   }),
   actions: {
      async getStationsStatuses() {
         try {
            const { data } = await api({
               url: '/api/v1/charging-stations/public/statuses',
               method: 'GET',
            })
            this.statuses = data.map((el) => { return { ...el, value: el.name } })
         } catch (error: any) {
            console.log(error);
         }
      },
      async getStations(query = '', page = 0, size = 10) {
         try {
            const { data } = await api({
               url: 'api/v1/charging-stations/admin/search',
               method: 'GET',
               params: { query, page, size }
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
