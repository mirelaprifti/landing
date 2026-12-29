import { mark } from './mark'
export type Scene = { type:'mark'; duration:number; id:string; overlap?:number; under?:boolean }
export type SceneType = Scene['type']
export const builders = { mark }
