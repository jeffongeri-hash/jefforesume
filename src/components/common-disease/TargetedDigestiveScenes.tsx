import type { AdvancedSceneProps } from './advancedSceneTypes';
import GerdScene from './GerdScene';
import PepticUlcerScene from './PepticUlcerScene';
import BiliaryScene from './BiliaryScene';
import LiverScene from './LiverScene';
import IbdScene from './IbdScene';

export default function TargetedDigestiveScenes(props: AdvancedSceneProps) {
  if (props.lessonId === 'gerd') return <GerdScene {...props} />;
  if (props.lessonId === 'peptic-ulcer-disease') return <PepticUlcerScene {...props} />;
  if (props.lessonId === 'gallstones-biliary-colic') return <BiliaryScene {...props} />;
  if (props.lessonId === 'masld-and-cirrhosis') return <LiverScene {...props} />;
  return <IbdScene {...props} />;
}
