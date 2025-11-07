import axios from 'axios'
import { notification } from "ant-design-vue";

import { _profil } from './auth'; 
const instance = axios.create({
   baseURL: `${import.meta.env.VITE_BASE_URL}/`
})

export const api = ({ url, open = false, ...props }) => {

   let token = _profil.value.token
      ? _profil.value.token
      : null
   if (token) token = `Bearer ${token}`
   if (!open) {
      props.headers = {
         ...props.headers,
         Authorization:
            props.headers && props.headers.Authorization
               ? props.headers.Authorization
               : token
      }
   }
   if ('pk' in props && props.pk) {
      url = `${url}/${props.pk}`
   }
   return instance({
      url: url,
      ...props
   })
}

function createAxiosResponseInterceptor() {
   const interceptor = instance.interceptors.response.use(
      (response) => response,
      (error) => {
         if (error.response?.data?.code === 134) {
            const access_token = localStorage.getItem('access_token')
            if (access_token) {
               Clear()
            }
            return Promise.reject(error)
         }
         if (error.response.status == 400) {
            notification.error({
               message: "Xatolik yuz berdi",
               description: "Xato",
               duration: 3,
            });
            return Promise.reject(error)
         }
         if (error.response.status == 401) {
            notification.error({
               message: "Xatolik yuz berdi",
               description: "Ruxsat yo'q",
               duration: 3,
            });
            Clear()

            return Promise.reject(error)
         }
         if (error.response.status == 403) {
            notification.error({
               message: "Xatolik yuz berdi",
               description: "Taqiqlangan",
               duration: 3,
            });
            return Promise.reject(error)
         }
         if (error.response.status == 404) {
            notification.error({
               message: "Xatolik yuz berdi",
               description: "Topilmadi",
               duration: 3,
            });
            return Promise.reject(error)
         }
         if (Math.floor(error.response.status / 100) == 5) {
            notification.error({
               message: "Xatolik yuz berdi",
               description: "Serverda xatolik",
               duration: 3,
            });
            return Promise.reject(error)
         }
         axios.interceptors.response.eject(interceptor)
         return refreshAccessToken(error)
      }
   )
}

function refreshAccessToken(error) {
   const refresh_token = localStorage.getItem('refresh_token')
   if (refresh_token) {
      return axios({
         url: `${import.meta.env.VITE_APP_BASE_URL}${import.meta.env.VITE_AOO_BASE_API_VERSION}/auth`,
         method: 'POST',
         data: {
            grantType: 'refreshToken',
            refreshToken: refresh_token
         }
      })
         .then(({ data }) => {
            localStorage.setItem('access_token', data?.accessToken)
            localStorage.setItem('refresh_token', data?.refreshToken)
            return axios({
               ...error.response.config,
               headers: {
                  ...error.response.config.headers,
                  Authorization: `Bearer ${data?.accessToken}`
               }
            })
         })
         .catch((error2) => {
            console.log('error2', error2);

            Clear()
            return Promise.reject(error2)
         })
         .finally(createAxiosResponseInterceptor)
   }

   return Promise.reject('Error')
}

function Clear() {
   localStorage.removeItem('profile')
   window.location.href = '/'
   return null
}

createAxiosResponseInterceptor()
