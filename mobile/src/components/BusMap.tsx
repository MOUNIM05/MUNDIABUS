import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Linking, Platform, Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { Icon, Note, Row, T } from './ui-kit';
import { colors as c } from '@/theme/tokens';
import { fitRoute, interpolateBus, TILE_SIZE, type Point } from '@/utils/routeMap';
import type { Simulation, Stop } from '@/types/domain';

const MAP_HEIGHT = 350;
function Segment({ a,b,color,width }: { a: Point; b: Point; color: string; width: number }) {
  const distance = Math.hypot(b.x-a.x,b.y-a.y);
  return <View pointerEvents="none" style={{position:'absolute',left:(a.x+b.x-distance)/2,top:(a.y+b.y-width)/2,width:distance,height:width,borderRadius:width/2,backgroundColor:color,transform:[{rotate:Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI+'deg'}]}} />;
}
function Road({x,y,width,angle}: {x:number;y:number;width:number;angle:number}) {
  return <View pointerEvents="none" style={{position:'absolute',left:x,top:y,width,height:9,backgroundColor:'#fff',borderTopWidth:1,borderBottomWidth:1,borderColor:'#d5ddd5',transform:[{rotate:angle+'deg'}]}} />;
}

export function BusMap({ stops,simulation,offline,preview=false }: { stops: Stop[]; simulation: Simulation | null; offline: boolean; preview?: boolean }) {
  const [width,setWidth] = useState(330);
  const [zoomDelta,setZoomDelta] = useState(0);
  const [hasTiles,setHasTiles] = useState(false);
  const map = fitRoute(stops,width,MAP_HEIGHT,zoomDelta);
  const current = !offline && simulation?.active ? interpolateBus(map.points,simulation.progress) : null;
  const [position] = useState(() => new Animated.ValueXY(current ?? {x:0,y:0}));
  const shown = useRef(false);
  const cameraKey = width + ':' + zoomDelta;
  const previousCamera = useRef(cameraKey);
  const previousProgress = useRef(0);
  const progress = simulation?.progress ?? 0;
  const x = current?.x, y = current?.y;
  useEffect(() => {
    if (x === undefined || y === undefined) { shown.current = false; return; }
    const wrapped = preview && previousProgress.current - progress > .5;
    previousProgress.current = progress;
    if (!shown.current || previousCamera.current !== cameraKey || wrapped) {
      position.setValue({x,y}); shown.current = true; previousCamera.current = cameraKey; return;
    }
    const move = Animated.timing(position,{toValue:{x,y},duration:3200,easing:Easing.linear,useNativeDriver:Platform.OS !== 'web'});
    move.start();
    return () => move.stop();
  },[x,y,position,cameraKey,preview,progress]);

  return <View style={{gap:10}}>
    <Row style={{justifyContent:'space-between'}}><T style={{fontWeight:'700',color:c.navy}}>Carte du trajet</T><T style={{fontSize:11,color:c.blue,fontWeight:'600'}}>GPS · SIMULATION</T></Row>
    <View accessibilityLabel="Carte GPS simulée avec les arrêts et le bus en déplacement" onLayout={event=>{const w=Math.round(event.nativeEvent.layout.width);if(w>0&&w!==width)setWidth(w);}} style={{height:MAP_HEIGHT,backgroundColor:'#e6ebe2',borderRadius:18,overflow:'hidden',position:'relative',borderWidth:1,borderColor:'#d6ded8'}}>
      <View pointerEvents="none" style={{position:'absolute',left:25,top:46,width:width*.35,height:76,borderRadius:12,backgroundColor:'#cce2c9'}}/>
      <View pointerEvents="none" style={{position:'absolute',left:width*.64,top:214,width:width*.28,height:68,borderRadius:13,backgroundColor:'#cce2c9'}}/>
      {[0,1,2,3].map(i=><Road key={'r'+i} x={-60} y={38+i*77} width={width+130} angle={-18}/>)}
      {[0,1,2,3].map(i=><Road key={'v'+i} x={-100+i*95} y={155} width={460} angle={71}/>)}
      {!offline && map.tiles.map(tile=><Image key={tile.id} source={{uri:'https://tile.openstreetmap.org/'+tile.id+'.png', ...(Platform.OS==='web'?{}:{headers:{'User-Agent':'MUNDIABUS-Academic-Demo/1.0'}})}} cachePolicy="disk" contentFit="fill" transition={0} onLoad={()=>setHasTiles(true)} style={{position:'absolute',left:tile.left,top:tile.top,width:TILE_SIZE,height:TILE_SIZE}}/>)}
      {map.points.slice(1).map((b,index)=><Segment key={'outline'+index} a={map.points[index]} b={b} width={10} color={c.white}/>)}
      {map.points.slice(1).map((b,index)=><Segment key={'route'+index} a={map.points[index]} b={b} width={6} color={c.blue}/>)}
      {map.points.map((point,index)=><View key={stops[index]?.id??index} pointerEvents="none" style={{position:'absolute',left:point.x-8,top:point.y-8}}>
        <View style={{width:16,height:16,borderRadius:8,backgroundColor:index===0?c.accent:c.blue,borderWidth:3,borderColor:c.white}}/>
        {(index===0||index===map.points.length-1)&&<View style={{position:'absolute',left:-42,top:index===0?20:-30,width:100,paddingVertical:3,paddingHorizontal:4,borderRadius:6,backgroundColor:'rgba(255,255,255,0.94)'}}><T numberOfLines={1} style={{fontSize:10,color:c.navy,fontWeight:'600',textAlign:'center'}}>{stops[index]?.name}</T></View>}
      </View>)}
      {current && <Animated.View accessibilityLabel="Bus en déplacement" pointerEvents="none" style={{position:'absolute',left:-19,top:-19,width:38,height:38,transform:position.getTranslateTransform(),borderRadius:19,backgroundColor:c.blue,borderWidth:3,borderColor:c.white,alignItems:'center',justifyContent:'center',shadowColor:c.navy,shadowOpacity:.25,shadowRadius:5,elevation:4}}><Icon name="bus" color={c.white} size={20}/></Animated.View>}
      <View style={{position:'absolute',right:10,top:10,gap:6}}>
        {[{label:'Zoom avant',icon:'add' as const,delta:1},{label:'Zoom arrière',icon:'remove' as const,delta:-1},{label:'Recentrer la carte',icon:'locate' as const,delta:0}].map(action=><Pressable key={action.label} accessibilityRole="button" accessibilityLabel={action.label} onPress={()=>setZoomDelta(v=>action.delta===0?0:Math.max(-2,Math.min(2,v+action.delta)))} style={{width:40,height:40,borderRadius:10,backgroundColor:c.white,alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:c.border}}><Icon name={action.icon} color={c.navy} size={19}/></Pressable>)}
      </View>
      <View style={{position:'absolute',left:10,top:10,backgroundColor:c.white,borderRadius:8,paddingHorizontal:8,paddingVertical:5}}><Row><Icon name={current?'radio-button-on':'time-outline'} size={14} color={current?'#16A782':c.muted}/><T style={{fontSize:11,fontWeight:'600'}}>{offline?'Hors connexion':current?(preview?'Bus démo en mouvement':'Bus en mouvement'):'En attente du bus'}</T></Row></View>
      <View style={{position:'absolute',right:4,bottom:4,backgroundColor:'rgba(255,255,255,0.92)',borderRadius:4,paddingHorizontal:5}}><T onPress={()=>void Linking.openURL('https://www.openstreetmap.org/copyright').catch(()=>undefined)} style={{fontSize:10,color:c.navy}}>{!offline&&hasTiles?'© OpenStreetMap contributors':'Fond schématique · simulation'}</T></View>
    </View>
    <Row><Icon name="bus" size={17} color={c.blue}/><Note>{current ? (preview?'Animation fictive en boucle, aucun trajet planifié en cours.':'Bus en déplacement sur un tracé indicatif.') : 'Les points bleus représentent les arrêts de la ligne.'}</Note></Row>
    <Note>Positions, ligne et circulation illustratives. Le fond cartographique n’est pas un suivi GPS réel.</Note>
  </View>;
}
