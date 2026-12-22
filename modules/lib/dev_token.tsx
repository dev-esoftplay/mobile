// withHooks
// noPage
import React from 'react';
import { Animated, Keyboard, KeyboardAvoidingView, Modal, PanResponder, Platform, Pressable, Text, TextInput, useWindowDimensions, View } from 'react-native';
import * as Updates from 'expo-updates';
import useGlobalState from 'esoftplay/global';
import { LibIcon } from 'esoftplay/cache/lib/icon/import';
import useSafeState from 'esoftplay/state';
import { Fragment, useRef } from 'react';



export interface ComponentTokenArgs {

}
export interface ComponentTokenProps {

}

export const state = useGlobalState<any>(undefined, { persistKey: 'dev-token', loadOnInit: true, inFastStorage: true })
export const show = useGlobalState(false)
export default function m(props: ComponentTokenProps): any {
  const FAB_SIZE = 50
  const { width: screenWidth, height: screenHeight } = useWindowDimensions()
  const [activeToken] = state.useState()
  const [fabDragging, setFabDragging] = useSafeState(false)
  const [fabSide, setFabSide] = useSafeState<'left' | 'right'>('right')
  const [tokenVisible, setTokenVisible] = show.useState()
  const [userName, setUserName] = useSafeState('')
  const [password, setPassword] = useSafeState('')
  const fabPos = useRef({ x: screenWidth - FAB_SIZE, y: screenHeight - 200 - FAB_SIZE })
  const fabPan = useRef(new Animated.ValueXY({ ...fabPos.current })).current
  const screenSize = useRef({ width: screenWidth, height: screenHeight })
  screenSize.current = { width: screenWidth, height: screenHeight }

  const fabResponder = useRef(PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dx) > 4 || Math.abs(g.dy) > 4,
    onPanResponderGrant: () => {
      setFabDragging(true)
      fabPan.setOffset({ x: fabPos.current.x, y: fabPos.current.y })
      fabPan.setValue({ x: 0, y: 0 })
    },
    onPanResponderMove: Animated.event([null, { dx: fabPan.x, dy: fabPan.y }], { useNativeDriver: false }),
    onPanResponderRelease: (_, g) => {
      fabPan.flattenOffset()
      const size = screenSize.current
      const centerX = fabPos.current.x + g.dx + FAB_SIZE / 2
      const toRight = centerX > size.width / 2
      const targetX = toRight ? size.width - FAB_SIZE : 0
      const targetY = Math.min(Math.max(fabPos.current.y + g.dy, 60), size.height - FAB_SIZE - 40)
      fabPos.current = { x: targetX, y: targetY }
      setFabSide(toRight ? 'right' : 'left')
      setFabDragging(false)
      Animated.spring(fabPan, { toValue: { x: targetX, y: targetY }, bounciness: 8, useNativeDriver: false }).start()
    },
  })).current

  function closeTokenModal() {
    Keyboard.dismiss()
    setTokenVisible(false)
    setUserName('')
  }

  function submitToken() {
    const uname = userName.trim()
    if (!uname) return
    const pass = password.trim()
    if (!pass) return
    state.set(btoa(uname + ":" + pass))
    setTokenVisible(false)
    Updates?.reloadAsync?.()
  }

  return (
    <Fragment>
      <Animated.View {...fabResponder.panHandlers} style={{ position: 'absolute', top: 0, left: 0, transform: fabPan.getTranslateTransform() }}>
        <View style={{ position: 'absolute', top: 3, bottom: -3, left: fabDragging || fabSide === 'right' ? 3 : 0, right: fabDragging ? -3 : fabSide === 'right' ? 0 : 3, borderRadius: fabDragging ? FAB_SIZE / 2 : 0, borderTopLeftRadius: fabDragging || fabSide === 'right' ? (fabDragging ? FAB_SIZE / 2 : 14) : 0, borderBottomLeftRadius: fabDragging || fabSide === 'right' ? (fabDragging ? FAB_SIZE / 2 : 14) : 0, borderTopRightRadius: fabDragging || fabSide === 'left' ? (fabDragging ? FAB_SIZE / 2 : 14) : 0, borderBottomRightRadius: fabDragging || fabSide === 'left' ? (fabDragging ? FAB_SIZE / 2 : 14) : 0, backgroundColor: '#000000' }} />
        <Pressable onPress={() => setTokenVisible(true)} style={({ pressed }) => ({ width: FAB_SIZE, height: FAB_SIZE, borderTopLeftRadius: fabDragging ? FAB_SIZE / 2 : fabSide === 'right' ? 14 : 0, borderBottomLeftRadius: fabDragging ? FAB_SIZE / 2 : fabSide === 'right' ? 14 : 0, borderTopRightRadius: fabDragging ? FAB_SIZE / 2 : fabSide === 'left' ? 14 : 0, borderBottomRightRadius: fabDragging ? FAB_SIZE / 2 : fabSide === 'left' ? 14 : 0, backgroundColor: pressed ? '#FACC15' : '#FDE047', borderWidth: 2, borderLeftWidth: !fabDragging && fabSide === 'left' ? 0 : 2, borderRightWidth: !fabDragging && fabSide === 'right' ? 0 : 2, borderColor: '#000000', alignItems: 'center', justifyContent: 'center' })}>
          <LibIcon name="key-variant" color="#000000" />
          {!!activeToken && (
            <View style={{ position: 'absolute', top: 6, right: 6, width: 10, height: 10, borderRadius: 5, backgroundColor: '#22C55E', borderWidth: 1.5, borderColor: '#000000' }} />
          )}
        </Pressable>
      </Animated.View>

      <Modal visible={tokenVisible} transparent animationType="fade" onRequestClose={closeTokenModal}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <Pressable onPress={closeTokenModal} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
            <Pressable onPress={() => { }} style={{ width: '100%', maxWidth: 360 }}>
              <View style={{ position: 'absolute', top: 5, left: 5, right: -5, bottom: -5, borderRadius: 16, backgroundColor: '#000000' }} />
              <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 2, borderColor: '#000000', padding: 20 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                  <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: '#FDE047', borderWidth: 2, borderColor: '#000000', alignItems: 'center', justifyContent: 'center' }}>
                    <LibIcon name="key-variant" size={18} color="#000000" />
                  </View>
                  <Text style={{ marginLeft: 10, fontSize: 16, fontWeight: '900', color: '#000000' }}>Input Token</Text>
                </View>
                <Text style={{ fontSize: 12, color: '#4B5563', marginBottom: 14 }}>Masukkan kode token kamu di bawah ini.</Text>

                <TextInput
                  value={userName}
                  onChangeText={setUserName}
                  placeholder="Username"
                  placeholderTextColor="#9CA3AF"
                  autoFocus
                  autoCorrect={false}
                  returnKeyType="next"
                  onSubmitEditing={submitToken}
                  style={{ borderWidth: 2, borderColor: '#000000', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 14, fontSize: 16, fontWeight: '800', letterSpacing: 2, color: '#000000', backgroundColor: '#FEFCE8' }}
                />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Password"
                  placeholderTextColor="#9CA3AF"
                  autoCorrect={false}
                  returnKeyType="done"
                  onSubmitEditing={submitToken}
                  style={{ borderWidth: 2, borderColor: '#000000', borderRadius: 12, paddingVertical: 12, marginTop: 3, paddingHorizontal: 14, fontSize: 16, fontWeight: '800', letterSpacing: 2, color: '#000000', backgroundColor: '#FEFCE8' }}
                />

                <View style={{ flexDirection: 'row', marginTop: 16 }}>
                  <Pressable onPress={closeTokenModal} style={({ pressed }) => ({ flex: 1, paddingVertical: 12, borderRadius: 12, borderWidth: 2, borderColor: '#000000', backgroundColor: pressed ? '#E5E7EB' : '#FFFFFF', alignItems: 'center', marginRight: 10 })}>
                    <Text style={{ fontSize: 13, fontWeight: '900', color: '#000000' }}>BATAL</Text>
                  </Pressable>
                  <Pressable onPress={submitToken} style={({ pressed }) => ({ flex: 1, paddingVertical: 12, borderRadius: 12, borderWidth: 2, borderColor: '#000000', backgroundColor: pressed ? '#FACC15' : '#FDE047', alignItems: 'center', opacity: userName.trim() ? 1 : 0.5 })}>
                    <Text style={{ fontSize: 13, fontWeight: '900', color: '#000000' }}>SIMPAN</Text>
                  </Pressable>
                </View>
              </View>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
    </Fragment>
  )
}