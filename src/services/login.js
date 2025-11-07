import { defineStore } from 'pinia'
import { api } from '@/utils/api/index.js'
import useCore from '@/store/core.pinia.js'
import { _profil } from './profile'
import { notification } from "ant-design-vue";

const useAuth = defineStore('auth', {
   state: () => ({
      user: null,
      loadingLogin: false,
      isRegistered: true,
      phoneNumber: null,
      otp: {
         otpKey: null,
         retryTimeMin: 0,
         expireOtpMin: 0
      }
   }),
   actions: {
      clearOtp() {
         this.otp.expireOtpMin = null
         this.otp.retryTimeMin = null
         this.otp.otpKey = null
         this.isRegistered = true
      },

      parseJwt(token) {
         var base64Url = token.split('.')[1];
         var base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
         var jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function (c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
         }).join(''));

         return JSON.parse(jsonPayload);
      },

      getGenerateOtp(form) {
         const core = useCore()
         core.loadingUrl.add('auth/generate/otp')
         api({
            url: 'otp',
            open: true,
            method: 'POST',
            data: {
               phoneNumber: '+998' + form.phone_number,
               token: form.token
            }
         })
            .then(({ data }) => {
               this.otp = data
               this.phoneNumber = form.phone_number
            })
            .catch((error) => {
               if (error.response.data.code === 109) {
                  this.isRegistered = false
                  this.phoneNumber = form.phone_number
               } else {
                  core.switchStatus(error)
               }
            })
            .finally(() => {
               core.loadingUrl.delete('auth/generate/otp')
            })
      },
      retryOtp(token) {
         const core = useCore()
         core.loadingUrl.add('auth/retry/otp')
         api({
            url: 'otp',
            open: true,
            method: 'POST',
            data: {
               phoneNumber: '+998' + this.phoneNumber,
               token: token
            }
         })
            .then(({ data }) => {
               this.otp = data
            })
            .catch((error) => {
               core.switchStatus(error)
            })
            .finally(() => {
               core.loadingUrl.delete('auth/retry/otp')
            })
      },
      register(code, callback) {
         const core = useCore()
         core.loadingUrl.add('auth/login')
         api({
            url: 'api/auths/v1/one-id',
            method: 'GET',
            params: {
               code
            }
         })
            .then(({ data }) => {
               _profil.value = data
               _profil.value.special_task = this.parseJwt(data.token)?.special_task
               this.otp = data
               callback()
            })
            .catch((error) => {
               core.switchStatus(error)
            })
            .finally(() => {
               core.loadingUrl.delete('auth/login')
            })
      },
      registerPinfl(code, password, callback) {
         const core = useCore()
         core.loadingUrl.add('auth/login')
         api({
            url: 'api/auths/v1/simple',
            method: 'GET',
            params: {
               code,
               password
            }
         })
            .then(({ data }) => {
               _profil.value = data
               _profil.value.special_task = this.parseJwt(data.token)?.special_task
               this.otp = data
               callback()
            })
            .catch((error) => {
               if (error.response.status == 401 || error.response.status == 403)
                  notification.error({
                     message: "Xatolik yuz berdi",
                     description: "Tizimda bunday foydalanuvchi yo'q",
                     duration: 3,
                  });
               core.switchStatus(error)
            })
            .finally(() => {
               core.loadingUrl.delete('auth/login')
            })
      },
      logout() {
         api({
            url: 'api/auths/v1/logout',
            method: 'POST'
         })
            .then(({ data }) => {
               console.log(data);
            })
            .catch((error) => {
               console.log(error);
            })
          
      }
   }
})
export default useAuth

