import { useCallback, useState } from 'react'
import { router, useFocusEffect } from 'expo-router'
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { SafeAreaView } from 'react-native-safe-area-context'
import OversightSignIn from '@/components/OversightSignIn'
import { friendlyAuthError } from '@/lib/config'
import { useAuth } from '@/lib/auth'

export default function LoginScreen() {
  const { apiBase, setApiBase, requestLink, signInWithCode, linkError, clearLinkError, token, staffToken } = useAuth()

  useFocusEffect(
    useCallback(() => {
      if (token || staffToken) router.replace('/')
    }, [token, staffToken])
  )
  const [serverDraft, setServerDraft] = useState(apiBase)
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState<'link' | 'code' | null>(null)
  const [error, setError] = useState('')
  const [emailSent, setEmailSent] = useState(false)
  const [showServer, setShowServer] = useState(__DEV__)
  const [titleTaps, setTitleTaps] = useState(0)
  const [mode, setMode] = useState<'oversight' | 'volunteer'>('oversight')

  function switchMode(next: 'oversight' | 'volunteer') {
    setMode(next)
    setError('')
    setEmailSent(false)
    clearLinkError()
  }

  async function sendLink() {
    setBusy('link')
    setError('')
    try {
      await setApiBase(serverDraft)
      clearLinkError()
      await requestLink(email)
      setEmailSent(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send the sign-in link')
    } finally {
      setBusy(null)
    }
  }

  async function useCode() {
    setBusy('code')
    setError('')
    try {
      await setApiBase(serverDraft)
      clearLinkError()
      await signInWithCode(email, code)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in with that code')
    } finally {
      setBusy(null)
    }
  }

  return (
    <LinearGradient colors={['#2563eb', '#9333ea', '#4338ca']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.fill}>
      <SafeAreaView style={styles.fill}>
        <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            {emailSent ? (
              <View style={styles.card}>
                <Text style={styles.title}>Check your email</Text>
                <Text style={styles.help}>We've sent a sign-in link to</Text>
                <Text style={styles.email}>{email.trim()}</Text>
                <Text style={styles.help}>Click the link in the email to sign in. On this phone, the link opens TheoShift.</Text>
                <View style={styles.note}>
                  <Text style={styles.noteText}>Check your spam folder if you don't see the email within a few minutes.</Text>
                </View>
                <Pressable onPress={() => setEmailSent(false)} style={styles.textButton}>
                  <Text style={styles.textButtonLabel}>← Back to login</Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.card}>
                <Image source={require('../assets/images/icon.png')} style={styles.logo} accessibilityLabel="TheoShift" />
                <Text
                  style={styles.title}
                  onPress={() => {
                    const next = titleTaps + 1
                    setTitleTaps(next)
                    if (next >= 7) setShowServer(true)
                  }}
                >
                  TheoShift
                </Text>
                <Text style={styles.subtitle}>Event Coordination Platform</Text>

                {showServer ? (
                  <>
                    <Text style={styles.label}>Server</Text>
                    <TextInput
                      value={serverDraft}
                      onChangeText={setServerDraft}
                      onEndEditing={() => void setApiBase(serverDraft)}
                      autoCapitalize="none"
                      autoCorrect={false}
                      keyboardType="url"
                      style={styles.input}
                    />
                  </>
                ) : null}

                <View style={styles.toggle}>
                  <Pressable
                    testID="sign-in-oversight"
                    style={[styles.toggleItem, mode === 'oversight' && styles.toggleOn]}
                    onPress={() => switchMode('oversight')}
                  >
                    <Text style={[styles.toggleText, mode === 'oversight' && styles.toggleTextOn]}>👔 Oversight</Text>
                  </Pressable>
                  <Pressable
                    testID="sign-in-volunteer"
                    style={[styles.toggleItem, mode === 'volunteer' && styles.toggleOn]}
                    onPress={() => switchMode('volunteer')}
                  >
                    <Text style={[styles.toggleText, mode === 'volunteer' && styles.toggleTextOn]}>🙋 Volunteer</Text>
                  </Pressable>
                </View>

                <View style={styles.banner}>
                  <Text style={styles.bannerText}>
                    {mode === 'oversight' ? '👔 Signing in as Oversight or Support' : '🙋 Signing in as Volunteer'}
                  </Text>
                </View>

                {mode === 'oversight' ? (
                  <>
                    <OversightSignIn showIntro={false} beforeSubmit={() => setApiBase(serverDraft)} />
                    {linkError ? <Text style={styles.error}>{friendlyAuthError(linkError)}</Text> : null}
                  </>
                ) : (
                  <>
                    <Text style={styles.label}>Email Address</Text>
                    <TextInput
                      testID="sign-in-email"
                      value={email}
                      onChangeText={setEmail}
                      autoCapitalize="none"
                      autoCorrect={false}
                      keyboardType="email-address"
                      textContentType="emailAddress"
                      placeholder="your.email@example.com"
                      style={styles.input}
                    />
                    <Text style={styles.label}>Sign-in code</Text>
                    <TextInput
                      testID="sign-in-code"
                      value={code}
                      onChangeText={setCode}
                      autoCapitalize="none"
                      autoCorrect={false}
                      secureTextEntry
                      placeholder="Only if you were given a code"
                      style={styles.input}
                    />
                    <View style={styles.note}>
                      <Text style={styles.noteText}>
                        Invited volunteers only. Leave the code blank and we will email a sign-in link. If you were given a code, enter it and sign in with that.
                      </Text>
                    </View>
                    {error || linkError ? <Text style={styles.error}>{error || friendlyAuthError(linkError)}</Text> : null}
                    <Pressable
                      style={[styles.button, styles.codeButton, (!email.trim() || !code.trim() || busy) && styles.buttonDisabled]}
                      disabled={!email.trim() || !code.trim() || !!busy}
                      onPress={() => void useCode()}
                    >
                      {busy === 'code' ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Sign in with code</Text>}
                    </Pressable>
                    <Pressable
                      style={[styles.secondary, (!email.trim() || busy) && styles.buttonDisabled]}
                      disabled={!email.trim() || !!busy}
                      onPress={() => void sendLink()}
                    >
                      {busy === 'link' ? (
                        <ActivityIndicator color="#15803d" />
                      ) : (
                        <Text style={styles.secondaryText}>Send Sign-In Link</Text>
                      )}
                    </Pressable>
                    <View style={styles.helpBox}>
                      <Text style={styles.helpTitle}>Need Help?</Text>
                      <Text style={styles.helpBody}>
                        If you need to update your email address or have any questions, contact TheoShift Support.
                      </Text>
                      <Pressable onPress={() => void Linking.openURL('mailto:theoshift.team@gmail.com')}>
                        <Text style={styles.helpLink}>TheoShift Support</Text>
                      </Pressable>
                    </View>
                  </>
                )}
              </View>
            )}
            <Text style={styles.footer}>TheoShift • Volunteer Coordination Platform</Text>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', padding: 16, paddingVertical: 28 },
  card: {
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  logo: { width: 88, height: 88, borderRadius: 20, alignSelf: 'center', marginBottom: 12 },
  title: { fontSize: 30, fontWeight: '700', color: '#111827', textAlign: 'center' },
  subtitle: { marginTop: 4, textAlign: 'center', color: '#4b5563' },
  help: { marginTop: 8, textAlign: 'center', color: '#4b5563', lineHeight: 22 },
  email: { marginTop: 8, textAlign: 'center', fontSize: 18, fontWeight: '700', color: '#111827' },
  toggle: {
    flexDirection: 'row',
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    padding: 4,
    marginTop: 20,
  },
  toggleItem: {
    flex: 1,
    minHeight: 48,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleOn: { backgroundColor: '#fff' },
  toggleText: { color: '#4b5563', fontWeight: '600', fontSize: 15 },
  toggleTextOn: { color: '#111827' },
  banner: {
    marginTop: 16,
    backgroundColor: '#eff6ff',
    borderLeftWidth: 4,
    borderLeftColor: '#60a5fa',
    borderRadius: 8,
    padding: 12,
  },
  bannerText: { color: '#1d4ed8', fontSize: 14 },
  label: { marginTop: 16, marginBottom: 6, color: '#374151', fontWeight: '600' },
  input: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
  },
  note: {
    marginTop: 16,
    backgroundColor: '#eff6ff',
    borderLeftWidth: 4,
    borderLeftColor: '#60a5fa',
    padding: 12,
  },
  noteText: { color: '#1d4ed8', lineHeight: 20, fontSize: 14 },
  button: {
    marginTop: 16,
    borderRadius: 12,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  codeButton: { backgroundColor: '#16a34a' },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  secondary: {
    marginTop: 12,
    borderRadius: 12,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#16a34a',
    backgroundColor: '#fff',
  },
  secondaryText: { color: '#15803d', fontWeight: '700', fontSize: 16 },
  error: { marginTop: 12, color: '#b91c1c', lineHeight: 22 },
  helpBox: {
    marginTop: 20,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#bfdbfe',
    backgroundColor: '#eff6ff',
  },
  helpTitle: { fontWeight: '700', color: '#111827' },
  helpBody: { marginTop: 4, color: '#374151', lineHeight: 20 },
  helpLink: { marginTop: 8, color: '#2563eb', fontWeight: '700', minHeight: 32 },
  textButton: { marginTop: 16, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  textButtonLabel: { color: '#2563eb', fontWeight: '600' },
  footer: { marginTop: 16, textAlign: 'center', color: 'rgba(255,255,255,0.85)', fontSize: 13 },
})
