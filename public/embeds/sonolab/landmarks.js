// Reference points registered to the central section of each static mesh in cm.
// Stop labeling once the beam leaves the narrow reference slab.
export const landmarks={
 cardiac:[['RV',.3,9.3],['LV',4.0,12],['RA',-2.7,12.5],['LA',.28,16.1],['Septum',1.72,10.45]],
 a4c:[['RV',-2.25,7],['LV',2,6.4],['RA',-2,11.7],['LA',2,11.7],['Septum',-.46,6.9],['MV plane',2.1,9.75],['TV plane',-2.4,9.25],['Apex',.17,1.75]],
 plax:[['RV',-.22,4.4],['LV',-.9,8.8],['LA',5.2,9.4],['Septum',-.1,5.65],['MV plane',3.18,8.63],['Ao root',3.7,5.66],['Desc. Ao',5.16,11.74]],
 psax:[['RV',-2.86,5.24],['LV',.53,8.5],['Septum',-1.38,6.65],['Papillary',1.35,9.45],['LV wall',2.63,9.15]]
}
export const terms={'RV':'Right ventricle','LV':'Left ventricle','RA':'Right atrium','LA':'Left atrium','Septum':'Interventricular septum','MV plane':'Mitral valve plane','TV plane':'Tricuspid valve plane','Apex':'Cardiac apex','Ao root':'Aortic root','Desc. Ao':'Descending aorta','Papillary':'Papillary muscle','LV wall':'LV myocardium'}
export function target(f,x,d,z=0){
 const r=f.center.clone().set(x,-d,z).sub(f.center)
 return [r.dot(f.u),r.dot(f.down),r.dot(f.w)]
}
export function flow(f,s){
 // Parallel vessels along z. Steering is relative to the central ray.
 const angle=Math.asin(Math.max(-1,Math.min(1,f.down.z)))+(s.steer||0)*Math.PI/180
 return Math.sin(angle)
}
