import {createContext, useContext} from 'react';
import type {SceneLight} from './moods';

/** Luz de la escena actual: los personajes la leen para su rim light y su tinte. */
export const SceneLightContext = createContext<SceneLight | null>(null);
export const useSceneLight = () => useContext(SceneLightContext);
