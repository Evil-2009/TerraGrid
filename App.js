import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, StatusBar, Alert, ScrollView, Image } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';
import { captureRef } from 'react-native-view-shot';

const C = { bg: '#081321', panel: '#102238', panel2: '#142B43', teal: '#35D0B0', text: '#F4F8FC', muted: '#9FB1C4', line: '#24415B' };

function Action({ title, subtitle, icon, onPress }) {
  return <TouchableOpacity style={s.action} onPress={onPress} activeOpacity={0.82}>
    <View style={s.actionIcon}><Text style={{fontSize:22}}>{icon}</Text></View>
    <View style={{flex:1}}><Text style={s.actionTitle}>{title}</Text><Text style={s.actionSub}>{subtitle}</Text></View>
    <Text style={{color:C.teal,fontSize:22}}>›</Text>
  </TouchableOpacity>;
}

export default function App() {
  const [screen, setScreen] = useState('home');
  const [permission, requestPermission] = useCameraPermissions();
  const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions();
  const [cameraReady, setCameraReady] = useState(false);
  const [facing, setFacing] = useState('back');
  const cameraRef = useRef(null);
  const stampRef = useRef(null);
  const now = new Date();
  const dateText = now.toLocaleDateString('en-GB');
  const timeText = now.toLocaleTimeString('en-GB', {hour:'2-digit', minute:'2-digit', second:'2-digit'});

  const openCamera = async () => {
    if (!permission?.granted) {
      const p = await requestPermission();
      if (!p.granted) return Alert.alert('Camera permission', 'Allow camera access to take a site photo.');
    }
    if (!mediaPermission?.granted) {
      const p = await requestMediaPermission();
      if (!p.granted) return Alert.alert('Photos permission', 'Allow photo-library access to save the stamped image.');
    }
    setScreen('camera');
  };

  const takeStampedPhoto = async () => {
    try {
      if (!cameraReady) return Alert.alert('Camera', 'Please wait for the camera to be ready.');
      // Capture the camera preview together with the visible TerraGrid/date/time overlay.
      const uri = await captureRef(stampRef, { format: 'jpg', quality: 0.95, result: 'tmpfile' });
      await MediaLibrary.saveToLibraryAsync(uri);
      Alert.alert('Saved', 'The TerraGrid photo was saved to your photo library.', [{text:'OK', onPress:()=>setScreen('home')}]);
    } catch (e) {
      Alert.alert('Photo capture failed', String(e?.message || e));
    }
  };

  if (screen === 'camera') {
    return <SafeAreaView style={s.root}><StatusBar barStyle="light-content" />
      <View style={s.top}><TouchableOpacity onPress={()=>setScreen('home')}><Text style={s.back}>‹  Back</Text></TouchableOpacity><Text style={s.topTitle}>SITE PHOTO</Text><TouchableOpacity onPress={()=>setFacing(facing==='back'?'front':'back')}><Text style={s.back}>Flip</Text></TouchableOpacity></View>
      <View ref={stampRef} collapsable={false} style={s.previewWrap}>
        <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing={facing} onCameraReady={()=>setCameraReady(true)} />
        <View pointerEvents="none" style={s.watermark}>
          <View style={s.logoMark}><Text style={s.logoGlyph}>T</Text></View>
          <View><Text style={s.watermarkName}>TERRAGRID</Text><Text style={s.watermarkDate}>{dateText}  •  {timeText}</Text></View>
        </View>
      </View>
      <View style={s.cameraFooter}><Text style={s.hint}>Photo watermark: logo + date + time only</Text><TouchableOpacity onPress={takeStampedPhoto} style={s.shutterOuter}><View style={s.shutterInner}/></TouchableOpacity></View>
    </SafeAreaView>;
  }

  return <SafeAreaView style={s.root}><StatusBar barStyle="light-content" />
    <ScrollView contentContainerStyle={s.content}>
      <View style={s.header}>
        <View style={s.brandRow}><View style={s.brandIcon}><Text style={s.brandGlyph}>T</Text></View><View><Text style={s.brand}>TERRAGRID</Text><Text style={s.tagline}>ENGINEERING • SURVEYING • GIS</Text></View></View>
        <View style={s.status}><View style={s.dot}/><Text style={s.statusText}>NEW PROJECT</Text></View>
      </View>
      <View style={s.hero}><Text style={s.eyebrow}>FIELD WORKSPACE</Text><Text style={s.heroTitle}>Your drawings.{ '\n' }Your site. One workspace.</Text><Text style={s.heroSub}>A new engineering mapping workspace, built around CAD, GIS and field documentation.</Text></View>
      <Text style={s.section}>FIELD TOOLS</Text>
      <Action icon="📷" title="Survey Photo" subtitle="Capture with TerraGrid logo, date and time" onPress={openCamera}/>
      <Action icon="📐" title="Open CAD Drawing" subtitle="DXF / DWG engine integration — next build stage" onPress={()=>Alert.alert('CAD engine', 'The GeoCAD archive confirms a native GDAL dependency, but does not include the native source module. CAD import will be enabled after the native engine is integrated into the standalone app.')}/>
      <Action icon="🗺️" title="Map Workspace" subtitle="Mapbox integration — configuration required" onPress={()=>Alert.alert('Map workspace', 'The source bundle references @rnmapbox/maps. A standalone native build and Mapbox configuration are required.')}/>
      <View style={s.note}><Text style={s.noteTitle}>BUILD STATUS</Text><Text style={s.noteText}>Phase 1 starter: TerraGrid identity and stamped field-photo workflow. CAD/GIS engine is not yet integrated or verified.</Text></View>
      <Text style={s.footer}>TERRAGRID  •  INDEPENDENT APPLICATION</Text>
    </ScrollView>
  </SafeAreaView>;
}

const s = StyleSheet.create({
  root:{flex:1,backgroundColor:C.bg}, content:{padding:22,paddingBottom:40}, header:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginTop:12,marginBottom:34}, brandRow:{flexDirection:'row',alignItems:'center',gap:12}, brandIcon:{width:46,height:46,borderRadius:14,backgroundColor:C.teal,alignItems:'center',justifyContent:'center'}, brandGlyph:{fontSize:28,fontWeight:'900',color:C.bg}, brand:{color:C.text,fontWeight:'900',letterSpacing:2,fontSize:18}, tagline:{color:C.muted,fontSize:9,letterSpacing:1.4,marginTop:3}, status:{flexDirection:'row',alignItems:'center',gap:6,borderWidth:1,borderColor:C.line,borderRadius:20,paddingHorizontal:10,paddingVertical:7}, dot:{width:7,height:7,borderRadius:4,backgroundColor:C.teal}, statusText:{color:C.muted,fontSize:9,letterSpacing:1}, hero:{backgroundColor:C.panel,borderRadius:22,padding:22,borderWidth:1,borderColor:C.line,marginBottom:28}, eyebrow:{color:C.teal,fontSize:10,fontWeight:'800',letterSpacing:2,marginBottom:12}, heroTitle:{color:C.text,fontSize:29,fontWeight:'800',lineHeight:36}, heroSub:{color:C.muted,fontSize:13,lineHeight:20,marginTop:12}, section:{color:C.muted,fontSize:11,fontWeight:'800',letterSpacing:1.8,marginBottom:12}, action:{backgroundColor:C.panel,borderRadius:17,borderWidth:1,borderColor:C.line,padding:15,flexDirection:'row',alignItems:'center',gap:13,marginBottom:10}, actionIcon:{width:44,height:44,borderRadius:13,backgroundColor:C.panel2,alignItems:'center',justifyContent:'center'}, actionTitle:{color:C.text,fontSize:15,fontWeight:'700'}, actionSub:{color:C.muted,fontSize:11,marginTop:4}, note:{marginTop:18,backgroundColor:'#0B1C2C',borderLeftWidth:3,borderLeftColor:C.teal,padding:15,borderRadius:10}, noteTitle:{color:C.teal,fontSize:10,fontWeight:'900',letterSpacing:1.5,marginBottom:7}, noteText:{color:C.muted,fontSize:12,lineHeight:19}, footer:{textAlign:'center',color:'#587087',fontSize:9,letterSpacing:1.5,marginTop:28}, top:{height:58,paddingHorizontal:18,flexDirection:'row',alignItems:'center',justifyContent:'space-between'}, back:{color:C.teal,fontSize:15,fontWeight:'700'}, topTitle:{color:C.text,fontWeight:'800',letterSpacing:2,fontSize:12}, previewWrap:{flex:1,margin:12,borderRadius:18,overflow:'hidden',backgroundColor:'#000'}, watermark:{position:'absolute',left:16,bottom:18,flexDirection:'row',alignItems:'center',gap:10,backgroundColor:'rgba(5,15,25,0.72)',paddingHorizontal:12,paddingVertical:9,borderRadius:12}, logoMark:{width:30,height:30,borderRadius:9,backgroundColor:C.teal,alignItems:'center',justifyContent:'center'}, logoGlyph:{color:C.bg,fontSize:20,fontWeight:'900'}, watermarkName:{color:'#fff',fontSize:12,fontWeight:'900',letterSpacing:1.5}, watermarkDate:{color:'#E1EAF2',fontSize:10,marginTop:3}, cameraFooter:{height:126,alignItems:'center',justifyContent:'center'}, hint:{color:C.muted,fontSize:11,marginBottom:13}, shutterOuter:{width:68,height:68,borderRadius:34,borderWidth:4,borderColor:'#fff',alignItems:'center',justifyContent:'center'}, shutterInner:{width:52,height:52,borderRadius:26,backgroundColor:'#fff'}
});
