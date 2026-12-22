// withObject
// noPage
import { LibDev_tokenProperty } from 'esoftplay/cache/lib/dev_token/import';
import { LibUtils } from 'esoftplay/cache/lib/utils/import';
import esp from 'esoftplay/esp';
import useGlobalState from 'esoftplay/global';
import * as SecureStore from 'expo-secure-store';

type TokenProps = {
  access: string,
  refresh: string,
  expired: number
}


const isAccessed = useGlobalState(0)

const LibToken = {
  reset: () => {
    SecureStore.deleteItemAsync("credentialAppToken")
  },
  get: (): TokenProps => {
    return JSON.parse(String(SecureStore.getItem("credentialAppToken", {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY
    })) || "{access:\"\",refresh:\"\"}")
  },
  set: (token: TokenProps) => {
    SecureStore.setItem('credentialAppToken', JSON.stringify(token), {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    })
  },
  check: async () => new Promise<void>(async (resolve) => {
    if (isAccessed.get() == 1) {
      setTimeout(() => {
        resolve(LibToken.check())
      }, 1000);
      return
    } else {
      if (LibToken.get()?.expired && !isNaN(LibToken.get()?.expired) && (new Date().getTime() > (LibToken.get().expired * 1000) - (60 * 1000))) {
        isAccessed.set(1)
        const installation_id = await LibUtils.getInstallationID()
        const header: any = {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          "token-access": LibToken.get()?.access,
          "token-refresh": LibToken.get()?.refresh,
        }
        if (esp.isDebug("")) {
          header["installation-id"] = installation_id
          if (LibDev_tokenProperty?.state?.get()) {
            header['Authorization'] = `Basic ${LibDev_tokenProperty?.state?.get()}`
          }
        }

        fetch(esp.config().url + "refresh", {
          method: 'POST',
          headers: header,
          body: `installation_id=${encodeURIComponent(String(installation_id))}`
        }).then(async (response) => {
          const res = await response.json()
          // console.log("REFRESH TOKEN", {
          //   method: 'POST',
          //   headers: header,
          //   body: `installation_id=${encodeURIComponent(String(installation_id))}`
          // }, JSON.stringify(res, undefined, 2))
          if (res?.ok == 1)
            LibToken.set(res.result)
          isAccessed.set(0)
          resolve()
        }).catch((error) => {
          console.log({ error })
          isAccessed.set(0)
          resolve()
        })
      } else {
        isAccessed.set(0)
        resolve()
      }
    }
  })
}

export default LibToken
