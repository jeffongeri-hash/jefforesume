import { REGIONS } from '../msk';
import { shoulderSpecialist, SHOULDER_PATH } from '../msk/shoulderSpecialist';
import { armSpecialist, ARM_PATH } from '../msk/armSpecialist';
import { elbowForearmSpecialist, ELBOW_FOREARM_PATH } from '../msk/elbowForearmSpecialist';
import { wristHandSpecialist, WRIST_HAND_PATH } from '../msk/wristHandSpecialist';
import { neckSpecialist, NECK_PATH } from '../msk/neckSpecialist';
import { backSpineSpecialist, BACK_PATH } from '../msk/backSpineSpecialist';
import { faceSpecialist, FACE_PATH } from '../msk/faceSpecialist';
import { hipPelvisSpecialist, HIP_PELVIS_PATH } from '../msk/hipPelvisSpecialist';
import { thighSpecialist, THIGH_PATH } from '../msk/thighSpecialist';
import { kneeSpecialist, KNEE_PATH } from '../msk/kneeSpecialist';
import { calfSpecialist, CALF_PATH } from '../msk/calfSpecialist';
import { ankleFootSpecialist, ANKLE_FOOT_PATH } from '../msk/ankleFootSpecialist';
export const MSK_REGIONAL_INVENTORY=[
 {path:SHOULDER_PATH,region:shoulderSpecialist},{path:ARM_PATH,region:armSpecialist},{path:ELBOW_FOREARM_PATH,region:elbowForearmSpecialist},{path:WRIST_HAND_PATH,region:wristHandSpecialist},
 {path:NECK_PATH,region:neckSpecialist},{path:BACK_PATH,region:backSpineSpecialist},{path:FACE_PATH,region:faceSpecialist},{path:HIP_PELVIS_PATH,region:hipPelvisSpecialist},
 {path:THIGH_PATH,region:thighSpecialist},{path:KNEE_PATH,region:kneeSpecialist},{path:CALF_PATH,region:calfSpecialist},{path:ANKLE_FOOT_PATH,region:ankleFootSpecialist},
];
export const MSK_OVERVIEW_REGIONS=REGIONS;
export const MSK_STRUCTURE_COVERAGE=MSK_REGIONAL_INVENTORY.map(({path,region})=>({path,id:region.id,structureIds:region.structures.map(s=>s.id),coverage:'shared-normal-function-with-maintained-structure-detail'}));
