
import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Alert,
  ScrollView,
  Image,
  ActivityIndicator
} from 'react-native';

import { CameraView, useCameraPermissions } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';
import { captureRef } from 'react-native-view-shot';

const C = {
  bg: '#081321',
  panel: '#102238',
  panel2: '#142B43',
  teal: '#35D0B0',
  text: '#F4F8FC',
  muted: '#9FB1C4',
  line: '#24415B'
};

function Action({ title, subtitle, icon, onPress }) {
  return (
    <TouchableOpacity
      style={s.action}
      onPress={onPress}
      activeOpacity={0.82}
    >
      <View style={s.actionIcon}>
        <Text style={{ fontSize: 22 }}>{icon}</Text>
      </View>

      <View style={{ flex: 1 }}>
        <Text style={s.actionTitle}>{title}</Text>
        <Text style={s.actionSub}>{subtitle}</Text>
      </View>

      <Text style={{ color: C.teal, fontSize: 22 }}>›</Text>
    </TouchableOpacity>
  );
}

function makeTimestamp() {
  const now = new Date();

  return {
    date: now.toLocaleDateString('en-GB'),
    time: now.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    })
  };
}

export default function App() {
  const [screen, setScreen] = useState('home');

  const [cameraPermission, requestCameraPermission] =
    useCameraPermissions();

  const [cameraReady, setCameraReady] = useState(false);
  const [facing, setFacing] = useState('back');

  const [capturedUri, setCapturedUri] = useState(null);
  const [stamp, setStamp] = useState({
    date: '',
    time: ''
  });

  const [imageReady, setImageReady] = useState(false);
  const [saving, setSaving] = useState(false);

  const cameraRef = useRef(null);
  const stampedImageRef = useRef(null);

  const openCamera = async () => {
    try {
      if (!cameraPermission?.granted) {
        const result = await requestCameraPermission();

        if (!result.granted) {
          Alert.alert(
            'Camera permission',
            'Allow camera access to take a site photo.'
          );
          return;
        }
      }

      setCameraReady(false);
      setScreen('camera');

    } catch (error) {
      Alert.alert(
        'Camera error',
        String(error?.message || error)
      );
    }
  };

  const takePhoto = async () => {
    try {
      if (!cameraReady || !cameraRef.current) {
        Alert.alert(
          'Camera',
          'Please wait until the camera is ready.'
        );
        return;
      }

      const photo =
        await cameraRef.current.takePictureAsync({
          quality: 0.95,
          exif: false,
          skipProcessing: false
        });

      if (!photo?.uri) {
        throw new Error(
          'The camera did not return a photo file.'
        );
      }

      setStamp(makeTimestamp());
      setImageReady(false);
      setCapturedUri(photo.uri);
      setScreen('preview');

    } catch (error) {
      Alert.alert(
        'Photo capture failed',
        String(error?.message || error)
      );
    }
  };

  const saveStampedPhoto = async () => {
    if (
      !imageReady ||
      !stampedImageRef.current ||
      saving
    ) {
      return;
    }

    setSaving(true);

    try {
      const permission =
        await MediaLibrary.requestPermissionsAsync(
          true,
          ['photo']
        );

      if (!permission.granted) {
        Alert.alert(
          'Photos permission',
          'Allow TerraGrid to add the stamped photo to your photo library.'
        );
        return;
      }

      const outputUri = await captureRef(
        stampedImageRef,
        {
          format: 'jpg',
          quality: 0.95,
          result: 'tmpfile'
        }
      );

      await MediaLibrary.saveToLibraryAsync(outputUri);

      Alert.alert(
        'Saved',
        'The TerraGrid photo with logo, date and time was saved to Photos.',
        [
          {
            text: 'OK',
            onPress: () => {
              setCapturedUri(null);
              setScreen('home');
            }
          }
        ]
      );

    } catch (error) {
      Alert.alert(
        'Save failed',
        String(error?.message || error)
      );

    } finally {
      setSaving(false);
    }
  };

  const retake = () => {
    setCapturedUri(null);
    setImageReady(false);
    setCameraReady(false);
    setScreen('camera');
  };

  // CAMERA SCREEN

  if (screen === 'camera') {
    return (
      <SafeAreaView style={s.root}>
        <StatusBar barStyle="light-content" />

        <View style={s.top}>
          <TouchableOpacity
            onPress={() => setScreen('home')}
          >
            <Text style={s.back}>‹ Back</Text>
          </TouchableOpacity>

          <Text style={s.topTitle}>SITE PHOTO</Text>

          <TouchableOpacity
            onPress={() =>
              setFacing(
                facing === 'back' ? 'front' : 'back'
              )
            }
          >
            <Text style={s.back}>Flip</Text>
          </TouchableOpacity>
        </View>

        <View style={s.livePreview}>
          <CameraView
            ref={cameraRef}
            style={StyleSheet.absoluteFill}
            facing={facing}
            onCameraReady={() => setCameraReady(true)}
          />

          {!cameraReady && (
            <View style={s.cameraLoading}>
              <ActivityIndicator
                color={C.teal}
                size="large"
              />
              <Text style={s.hint}>
                Starting camera…
              </Text>
            </View>
          )}

          <View
            pointerEvents="none"
            style={s.watermark}
          >
            <View style={s.logoMark}>
              <Text style={s.logoGlyph}>T</Text>
            </View>

            <View>
              <Text style={s.watermarkName}>
                TERRAGRID
              </Text>
              <Text style={s.watermarkDate}>
                Logo • Date • Time
              </Text>
            </View>
          </View>
        </View>

        <View style={s.cameraFooter}>
          <Text style={s.hint}>
            The watermark is added to the saved photo
          </Text>

          <TouchableOpacity
            onPress={takePhoto}
            disabled={!cameraReady}
            style={[
              s.shutterOuter,
              !cameraReady && { opacity: 0.4 }
            ]}
          >
            <View style={s.shutterInner} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // PHOTO PREVIEW SCREEN

  if (screen === 'preview') {
    return (
      <SafeAreaView style={s.root}>
        <StatusBar barStyle="light-content" />

        <View style={s.top}>
          <TouchableOpacity onPress={retake}>
            <Text style={s.back}>‹ Retake</Text>
          </TouchableOpacity>

          <Text style={s.topTitle}>
            PHOTO PREVIEW
          </Text>

          <View style={{ width: 55 }} />
        </View>

        <View style={s.reviewArea}>
          <View
            ref={stampedImageRef}
            collapsable={false}
            renderToHardwareTextureAndroid
            style={s.stampedFrame}
          >
            {capturedUri ? (
              <Image
                source={{ uri: capturedUri }}
                style={StyleSheet.absoluteFill}
                resizeMode="contain"
                onLoad={() => setImageReady(true)}
                onError={() =>
                  Alert.alert(
                    'Image error',
                    'Could not load the captured photo. Please retake it.'
                  )
                }
              />
            ) : null}

            <View
              pointerEvents="none"
              style={s.watermark}
            >
              <View style={s.logoMark}>
                <Text style={s.logoGlyph}>T</Text>
              </View>

              <View>
                <Text style={s.watermarkName}>
                  TERRAGRID
                </Text>

                <Text style={s.watermarkDate}>
                  {stamp.date} • {stamp.time}
                </Text>
              </View>
            </View>
          </View>

          {!imageReady && (
            <View style={s.previewLoading}>
              <ActivityIndicator color={C.teal} />
              <Text style={s.hint}>
                Preparing photo…
              </Text>
            </View>
          )}
        </View>

        <View style={s.reviewFooter}>
          <Text style={s.hint}>
            Watermark: TerraGrid logo, date and time only
          </Text>

          <TouchableOpacity
            onPress={saveStampedPhoto}
            disabled={!imageReady || saving}
            style={[
              s.saveButton,
              (!imageReady || saving) && {
                opacity: 0.5
              }
            ]}
          >
            {saving ? (
              <ActivityIndicator color={C.bg} />
            ) : (
              <Text style={s.saveButtonText}>
                Save to Photos
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // HOME SCREEN

  return (
    <SafeAreaView style={s.root}>
      <StatusBar barStyle="light-content" />

      <ScrollView contentContainerStyle={s.content}>
        <View style={s.header}>
          <View style={s.brandRow}>
            <View style={s.brandIcon}>
              <Text style={s.brandGlyph}>T</Text>
            </View>

            <View>
              <Text style={s.brand}>
                TERRAGRID
              </Text>

              <Text style={s.tagline}>
                ENGINEERING • SURVEYING • GIS
              </Text>
            </View>
          </View>

          <View style={s.status}>
            <View style={s.dot} />
            <Text style={s.statusText}>
              NEW PROJECT
            </Text>
          </View>
        </View>

        <View style={s.hero}>
          <Text style={s.eyebrow}>
            FIELD WORKSPACE
          </Text>

          <Text style={s.heroTitle}>
            Your drawings.
            {'\n'}
            Your site. One workspace.
          </Text>

          <Text style={s.heroSub}>
            A new engineering mapping workspace,
            built around CAD, GIS and field documentation.
          </Text>
        </View>

        <Text style={s.section}>
          FIELD TOOLS
        </Text>

        <Action
          icon="📷"
          title="Survey Photo"
          subtitle="Capture with TerraGrid logo, date and time"
          onPress={openCamera}
        />

        <Action
          icon="📐"
          title="Open CAD Drawing"
          subtitle="DXF / DWG engine integration — next build stage"
          onPress={() =>
            Alert.alert(
              'CAD engine',
              'CAD import is not integrated yet. The GeoCAD archive indicates a native GDAL dependency, but does not contain the native source module required to build it into TerraGrid.'
            )
          }
        />

        <Action
          icon="🗺️"
          title="Map Workspace"
          subtitle="GIS map integration — configuration required"
          onPress={() =>
            Alert.alert(
              'Map workspace',
              'The map engine is not integrated in this build. It requires a configured native map SDK and its credentials.'
            )
          }
        />

        <View style={s.note}>
          <Text style={s.noteTitle}>
            BUILD STATUS
          </Text>

          <Text style={s.noteText}>
            Phase 1: TerraGrid identity and a two-step
            field-photo workflow. The photo is captured
            by the camera, then stamped and saved.
            CAD/GIS is not yet integrated or verified.
          </Text>
        </View>

        <Text style={s.footer}>
          TERRAGRID • INDEPENDENT APPLICATION
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

// STYLES

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: C.bg
  },

  content: {
    padding: 22,
    paddingBottom: 40
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 34
  },

  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },

  brandIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: C.teal,
    alignItems: 'center',
    justifyContent: 'center'
  },

  brandGlyph: {
    fontSize: 28,
    fontWeight: '900',
    color: C.bg
  },

  brand: {
    color: C.text,
    fontWeight: '900',
    letterSpacing: 2,
    fontSize: 18
  },

  tagline: {
    color: C.muted,
    fontSize: 9,
    letterSpacing: 1.4,
    marginTop: 3
  },

  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 7
  },

  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: C.teal
  },

  statusText: {
    color: C.muted,
    fontSize: 9,
    letterSpacing: 1
  },

  hero: {
    backgroundColor: C.panel,
    borderRadius: 22,
    padding: 22,
    borderWidth: 1,
    borderColor: C.line,
    marginBottom: 28
  },

  eyebrow: {
    color: C.teal,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 12
  },

  heroTitle: {
    color: C.text,
    fontSize: 29,
    fontWeight: '800',
    lineHeight: 36
  },

  heroSub: {
    color: C.muted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 12
  },

  section: {
    color: C.muted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.8,
    marginBottom: 12
  },

  action: {
    backgroundColor: C.panel,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: C.line,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    marginBottom: 10
  },

  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: C.panel2,
    alignItems: 'center',
    justifyContent: 'center'
  },

  actionTitle: {
    color: C.text,
    fontSize: 15,
    fontWeight: '700'
  },

  actionSub: {
    color: C.muted,
    fontSize: 11,
    marginTop: 4
  },

  note: {
    marginTop: 18,
    backgroundColor: '#0B1C2C',
    borderLeftWidth: 3,
    borderLeftColor: C.teal,
    padding: 15,
    borderRadius: 10
  },

  noteTitle: {
    color: C.teal,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginBottom: 7
  },

  noteText: {
    color: C.muted,
    fontSize: 12,
    lineHeight: 19
  },

  footer: {
    textAlign: 'center',
    color: '#587087',
    fontSize: 9,
    letterSpacing: 1.5,
    marginTop: 28
  },

  top: {
    height: 58,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },

  back: {
    color: C.teal,
    fontSize: 15,
    fontWeight: '700'
  },

  topTitle: {
    color: C.text,
    fontWeight: '800',
    letterSpacing: 2,
    fontSize: 12
  },

  livePreview: {
    flex: 1,
    margin: 12,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#000'
  },

  cameraLoading: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#07111C'
  },

  watermark: {
    position: 'absolute',
    left: 16,
    bottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(5,15,25,0.78)',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12
  },

  logoMark: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: C.teal,
    alignItems: 'center',
    justifyContent: 'center'
  },

  logoGlyph: {
    color: C.bg,
    fontSize: 20,
    fontWeight: '900'
  },

  watermarkName: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.5
  },

  watermarkDate: {
    color: '#E1EAF2',
    fontSize: 10,
    marginTop: 3
  },

  cameraFooter: {
    height: 126,
    alignItems: 'center',
    justifyContent: 'center'
  },

  hint: {
    color: C.muted,
    fontSize: 11,
    marginBottom: 13,
    textAlign: 'center'
  },

  shutterOuter: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 4,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center'
  },

  shutterInner: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#fff'
  },

  reviewArea: {
    flex: 1,
    margin: 12,
    justifyContent: 'center',
    alignItems: 'center'
  },

  stampedFrame: {
    width: '100%',
    aspectRatio: 3 / 4,
    maxHeight: '100%',
    backgroundColor: '#000',
    overflow: 'hidden'
  },

  previewLoading: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: 'rgba(5,15,25,0.75)',
    padding: 18,
    borderRadius: 12
  },

  reviewFooter: {
    minHeight: 126,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18
  },

  saveButton: {
    backgroundColor: C.teal,
    borderRadius: 14,
    paddingHorizontal: 28,
    paddingVertical: 15,
    minWidth: 190,
    alignItems: 'center',
    justifyContent: 'center'
  },

  saveButtonText: {
    color: C.bg,
    fontSize: 15,
    fontWeight: '900'
  }
});
