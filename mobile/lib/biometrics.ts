import { Alert, Platform } from 'react-native'
import * as LocalAuthentication from 'expo-local-authentication'
import * as SecureStore from 'expo-secure-store'

const PREF_KEY = 'theoshift.biometric'

export type BiometricPreference = 'on' | 'off'

/** Apple calls this Face ID or Touch ID. Android uses the system biometric prompt (fingerprint or face unlock). */
export async function biometricLabel() {
  const types = await LocalAuthentication.supportedAuthenticationTypesAsync()
  const face = types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)
  const finger = types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)
  if (Platform.OS === 'ios') {
    if (face) return 'Face ID'
    if (finger) return 'Touch ID'
    return 'Face ID'
  }
  if (finger && !face) return 'fingerprint'
  if (face && !finger) return 'face unlock'
  return 'biometrics'
}

export async function canUseBiometrics() {
  const [hardware, enrolled] = await Promise.all([
    LocalAuthentication.hasHardwareAsync(),
    LocalAuthentication.isEnrolledAsync(),
  ])
  return hardware && enrolled
}

export async function biometricPreference(): Promise<BiometricPreference | null> {
  const value = await SecureStore.getItemAsync(PREF_KEY)
  if (value === 'on' || value === 'off') return value
  return null
}

export async function setBiometricPreference(value: BiometricPreference) {
  await SecureStore.setItemAsync(PREF_KEY, value)
}

export async function unlockWithBiometrics(label: string) {
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: `Unlock TheoShift with ${label}`,
    cancelLabel: 'Cancel',
    fallbackLabel: 'Use passcode',
    disableDeviceFallback: false,
  })
  return result.success
}

let offered = false

export function maybeOfferBiometric(): Promise<void> {
  if (offered) return Promise.resolve()
  offered = true
  return (async () => {
    if (await biometricPreference()) return
    if (!(await canUseBiometrics())) return
    const label = await biometricLabel()
    const message =
      Platform.OS === 'ios'
        ? `Next time you open TheoShift, unlock it with ${label}.`
        : 'Next time you open TheoShift, unlock it with this phone’s fingerprint or face unlock. Android uses the system biometric prompt.'
    await new Promise<void>((resolve) => {
      Alert.alert(
        `Use ${label}?`,
        message,
        [
          { text: 'Not now', onPress: () => void setBiometricPreference('off').finally(resolve) },
          { text: 'Turn on', onPress: () => void setBiometricPreference('on').finally(resolve) },
        ],
        { cancelable: false }
      )
    })
  })()
}
