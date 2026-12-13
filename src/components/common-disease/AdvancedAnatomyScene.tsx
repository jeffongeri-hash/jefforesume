import type { AdvancedSceneProps } from './advancedSceneTypes';
import CardiovascularAnatomyScene from './CardiovascularAnatomyScene';
import AirwayAlveolarAnatomyScene from './AirwayAlveolarAnatomyScene';
import EndocrineAnatomyScene from './EndocrineAnatomyScene';
import LowerUrinaryAnatomyScene from './LowerUrinaryAnatomyScene';
import DigestiveAnatomyScene from './DigestiveAnatomyScene';
import NeurologicAnatomyScene from './NeurologicAnatomyScene';
import JointAnatomyScene from './JointAnatomyScene';
import BloodAnatomyScene from './BloodAnatomyScene';
import { ADVANCED_LESSONS } from '@/data/commonDisease/advancedLessons';

export default function AdvancedAnatomyScene(props: AdvancedSceneProps) {
  switch (ADVANCED_LESSONS[props.lessonId].scene) {
    case 'cardiovascular': return <CardiovascularAnatomyScene {...props} />;
    case 'airway': return <AirwayAlveolarAnatomyScene {...props} />;
    case 'endocrine': return <EndocrineAnatomyScene {...props} />;
    case 'urinary': return <LowerUrinaryAnatomyScene {...props} />;
    case 'digestive': return <DigestiveAnatomyScene {...props} />;
    case 'neurologic': return <NeurologicAnatomyScene {...props} />;
    case 'joint': return <JointAnatomyScene {...props} />;
    case 'blood': return <BloodAnatomyScene {...props} />;
  }
}
