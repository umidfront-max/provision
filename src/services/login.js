import { defineStore } from 'pinia'
import { api } from './api'
import { _token } from './auth'
import { notification } from "ant-design-vue";

const useAuth = defineStore('auth', {
   state: () => ({


   }),
   actions: {

      login(data, callback) {
         console.log(data);
         api({
            url: '/api/v1/auth/login',
            method: 'POST',
            data: {
               ...data
            }
         })
            .then(({ data }) => {
               console.log(data);

               _token.value = data.tokenResponse?.token
               callback()
            })
            .catch((error) => {
               notification.error(error)
            })
      },

   }
})
export default useAuth

