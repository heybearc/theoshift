import { useEffect, useState } from 'react'
import MenuRow from '@/components/MenuRow'
import {
  biometricLabel,
  biometricPreference,
  canUseBiometrics,
  setBiometricPreference,
  unlockWithBiometrics,
  type BiometricPreference,
} from '@/lib/biometrics'
import { enablePhoneAlerts, phoneAlertPermission, type AlertPermission } from '@/lib/push'

export default function DeviceAccessRows({ apiBase, token }: { apiBase: string; token: string | null }) {
  const [alerts, setAlerts] = useState<AlertPermission | null>(null)
  const [bioLabel, setBioLabel] = useState('biometrics')
  const [bioAvailable, setBioAvailable] = useState(false)
  const [bioPref, setBioPref] = useState<BiometricPreference | null>(null)

  useEffect(() => {
    void phoneAlertPermission().then(setAlerts)
    void biometricLabel().then(setBioLabel)
    void canUseBiometrics().then(setBioAvailable)
    void biometricPreference().then(setBioPref)
  }, [])

  async function onAlerts() {
    if (!token) return
    await enablePhoneAlerts(apiBase, token)
    setAlerts(await phoneAlertPermission())
  }

  async function onBiometric() {
    if (!bioAvailable) return
    if (bioPref === 'on') {
      await setBiometricPreference('off')
      setBioPref('off')
      return
    }
    const ok = await unlockWithBiometrics(bioLabel)
    if (!ok) return
    await setBiometricPreference('on')
    setBioPref('on')
  }

  const alertDetail =
    alerts === 'granted'
      ? 'On for messages'
      : alerts === 'denied'
        ? 'Off. Tap to allow them in Settings.'
        : alerts === 'unavailable'
          ? 'Available on a physical phone'
          : 'Tap to allow message alerts'

  const bioTitle =
    bioLabel === 'fingerprint' ? 'Fingerprint' : bioLabel === 'face unlock' ? 'Face unlock' : bioLabel === 'biometrics' ? 'Biometrics' : bioLabel
  const bioDetail = !bioAvailable
    ? 'No Face ID, Touch ID, or fingerprint is enrolled'
    : bioPref === 'on'
      ? `On. Tap to turn ${bioLabel} off.`
      : `Off. Tap to unlock with ${bioLabel}.`

  return (
    <>
      {token ? <MenuRow title="Notifications" detail={alertDetail} onPress={() => void onAlerts()} /> : null}
      <MenuRow title={bioTitle} detail={bioDetail} onPress={() => void onBiometric()} />
    </>
  )
}
