import { createContext, useContext } from 'react'

// Inside a mountain scene the words set the height: the scene measures its text
// column and hands the chart beside it the height that makes both end on one
// line. 0 means "no wish": the chart keeps its own height.
export const SceneH = createContext(0)
export const useSceneH = () => useContext(SceneH)
// a chart's own height, moved to the scene's wish so the words and the chart
// end on one line: never past 1.15 times its own beside long text, and never
// under 0.55 times its own beside short text
export const fitH = (own, want) => (want ? Math.round(Math.min(own * 1.15, Math.max(own * 0.55, want))) : own)
