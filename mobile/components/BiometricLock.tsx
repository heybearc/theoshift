import { useEffect, useRef, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { SafeAreaView } from 'react-native-safe-area-context'
import { biometricLabel, unlockWithBiometrics } from '@/lib/biometrics'

export default function BiometricLock({
  onUnlock,
  onSignOut,
}: {
  onUnlock: () => void
  onSignOut: () => void
}) {
  const onUnlockRef = useRef(onUnlock)
  onUnlockRef.current = onUnlock
  const [label, setLabel] = useState('biometrics')
  const [failed, setFailed] = useState(false)

  async function unlock(name: string) {
    const ok = await unlockWithBiometrics(name)
    if (ok) onUnlockRef.current()
    else setFailed(true)
  }

  useEffect(() => {
    let cancelled = false
    void (async () => {
      const name = await biometricLabel()
      if (cancelled) return
      setLabel(name)
      await unlock(name)
    })()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <LinearGradient colors={['#2563eb', '#9333ea', '#4338ca']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.fill}>
      <SafeAreaView style={styles.fill}>
        <View style={styles.card}>
          <Text style={styles.kicker}>TheoShift</Text>
          <Text style={styles.title}>Unlock</Text>
          <Text style={styles.help}>Use {label} to open your signed-in session.</Text>
          {failed ? <Text style={styles.error}>That did not unlock the app.</Text> : null}
          <Pressable style={styles.button} onPress={() => void unlock(label)}>
            <Text style={styles.buttonText}>Try {label} again</Text>
          </Pressable>
          <Pressable style={styles.secondary} onPress={onSignOut}>
            <Text style={styles.secondaryText}>Sign out</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  card: {
    marginHorizontal: 20,
    marginTop: 80,
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderRadius: 24,
    padding: 28,
  },
  kicker: { color: '#1e40af', fontWeight: '700' },
  title: { marginTop: 8, fontSize: 32, fontWeight: '700', color: '#111827' },
  help: { marginTop: 12, color: '#4b5563', lineHeight: 22 },
  error: { marginTop: 12, color: '#b91c1c', lineHeight: 22 },
  button: {
    marginTop: 20,
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  secondary: { marginTop: 12, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { color: '#1d4ed8', fontWeight: '700' },
})
