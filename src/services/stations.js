import { defineStore } from 'pinia'
import { api } from './api'
import { notification } from "ant-design-vue";

const useStations = defineStore('stations', {
   state: () => ({
      stations: []
      
   }),
   actions: {
      getStations(query) {
         api({
            url: 'api/v1/charging-stations/admin/search',
            method: 'GET',
            params: {
               ...query
            }
         })
            .then(({ data }) => {
               this.stations = data
            })
            .catch((error) => {
               notification.error(error)
            })
      },
   }
})
export default useStations

